# POS 系統架構文件

## 概述

姨媽臭臭鍋 POS 系統是一個基於 Django REST Framework 的後端 API 服務，支援多店家管理、產品管理、訂單處理、會員管理與 QR Code 掃碼點餐功能。

---

## 技術棧

| 類別 | 技術 |
|------|------|
| 框架 | Django 5.2 + Django REST Framework |
| 資料庫 | PostgreSQL (Supabase) / SQLite3 (開發) |
| 認證 | JWT (Simple JWT) |
| API 文件 | drf-spectacular (OpenAPI / Swagger) |
| 雲端儲存 | Supabase Storage / Google Cloud Storage |
| 部署 | Docker + Gunicorn |

---

## 專案結構

```
pos-be/
├── core/                       # Django 核心設定
│   ├── settings.py             # 專案設定 (DB切換、JWT、CORS)
│   ├── urls.py                 # 主路由
│   └── middleware.py           # StoreId 識別中介層
├── products/                   # 產品與類別管理
│   ├── models.py               # Category, Product, CommonData
│   ├── views.py                # 產品 CRUD API
│   ├── views_category.py       # 類別 CRUD API
│   ├── views_common.py         # 通用資料 & 版本 API
│   ├── serializers.py
│   ├── management/             # 自訂 manage.py 命令
│   └── urls.py                 # /api/v1/product/
├── orders/                     # 訂單管理
│   ├── models.py               # Order, OrderItem, OrderSession
│   ├── views.py                # 訂單 CRUD、營收統計 API
│   ├── services.py             # 商業邏輯層 (建單/改單)
│   ├── serializers.py
│   └── urls.py                 # /api/v1/order/
├── store/                      # 店家設定
│   ├── models.py               # Store, StoreSetting, OffDay
│   ├── views.py                # 營業設定 API
│   ├── serializers.py
│   └── urls.py                 # /api/v1/store/
├── users/                      # 使用者與會員管理
│   ├── models.py               # User (店長/店員/顧客 + 會員資料)
│   ├── views.py                # 會員 CRUD、登入驗證
│   ├── serializers.py
│   └── urls.py                 # /api/v1/user/
├── scripts/                    # 工具腳本
│   └── import_all_csv.py       # CSV 資料匯入
├── export_csv/                 # 匯出的 CSV 原始資料
├── Dockerfile                  # 容器化部署
└── requirements.txt            # Python 依賴
```

---

## 系統架構圖

```mermaid
graph TB
    subgraph Client["客戶端"]
        FE["React 前端"]
        QR["QR Code 掃碼"]
    end

    subgraph Middleware["中介層"]
        CORS["CORS Middleware"]
        SID["StoreId Middleware"]
        JWT_MW["JWT Authentication"]
    end

    subgraph API["Django REST API"]
        PROD_API["Products API"]
        ORD_API["Orders API"]
        STORE_API["Store API"]
        USER_API["Users API"]
    end

    subgraph Services["商業邏輯"]
        ORD_SVC["OrderService"]
    end

    subgraph Database["資料庫"]
        PG["PostgreSQL / Supabase"]
    end

    subgraph Storage["檔案儲存"]
        GCS["Google Cloud Storage"]
    end

    FE --> CORS --> SID --> JWT_MW
    QR --> CORS
    JWT_MW --> PROD_API
    JWT_MW --> ORD_API
    JWT_MW --> STORE_API
    JWT_MW --> USER_API
    ORD_API --> ORD_SVC
    ORD_SVC --> PG
    PROD_API --> PG
    STORE_API --> PG
    USER_API --> PG
    PROD_API --> GCS
```

---

## 資料模型 (ER Diagram)

```mermaid
erDiagram
    Store ||--o{ User : "has members"
    Store ||--o{ Product : "sells"
    Store ||--o{ Category : "has"
    Store ||--o{ Order : "receives"
    Store ||--o{ OrderSession : "creates"
    Store ||--|| StoreSetting : "has setting"
    Store ||--o{ OffDay : "has off days"
    Store ||--o{ CommonData : "has config"

    Category ||--o{ Product : "contains"
    Order ||--o{ OrderItem : "contains"
    OrderItem }o--o| OrderItem : "side dishes"
    Product ||--o{ OrderItem : "referenced by"
    User ||--o{ Order : "created by"

    Store {
        int id PK
        string name
        string store_type "HOTPOT/BEVERAGE/BREAKFAST/OTHER"
        string slug "唯一網址代碼"
        datetime created_at
    }

    StoreSetting {
        int id PK
        bool is_manual_closed
        time open_time_1 "上午開始"
        time close_time_1 "上午結束"
        time open_time_2 "下午開始"
        time close_time_2 "下午結束"
        int member_cumulative_spending
        int member_discount
        int non_member_cumulative_spending
        int non_member_discount
    }

    OffDay {
        int id PK
        date date
        string reason
    }

    User {
        int id PK
        string username
        string role "OWNER/STAFF/CUSTOMER"
        string phone "唯一"
        date birthday
        string gender "M/F/O"
        int total_spent "累積消費金額"
        int store_id FK
    }

    Category {
        int id PK
        string name
        string color_code "#RRGGBB"
        int display_order
        bool is_side_dish
    }

    Product {
        int id PK
        string name
        int price
        string image_url
        bool is_active
        int display_order
    }

    Order {
        int id PK
        string order_sn "自動產生 YYYYMMDD+流水號"
        string session_token
        string dining_type "dine_in/take_out"
        string dining_number "桌號"
        int total_price
        string status "pending/preparing/finished/cancelled"
        int created_by FK "點餐人員"
        datetime created_at
    }

    OrderItem {
        int id PK
        int product_id FK
        string product_name "快照"
        int price
        int quantity
        string spicy
        bool is_side_dish
        int attached_to FK "副餐掛載"
    }

    OrderSession {
        int id PK
        string token "UUID"
        bool is_claimed
        datetime created_at "2hr 過期"
    }
```

---

## StoreId 中介層 (Middleware)

所有 API 請求都會經過 `StoreIdMiddleware`，自動識別店家身份：

```mermaid
flowchart TD
    A["收到 Request"] --> B{"路徑在白名單？"}
    B -->|是| Z["放行"]
    B -->|否| C{"有 JWT Token？"}
    C -->|是| D["從 User.store 取得 store_id"]
    C -->|否| E{"有 session_token？"}
    E -->|是| F["從 OrderSession 取得 store_id"]
    E -->|否| G{"Session 登入？"}
    G -->|是| H["從 request.user.store 取得"]
    G -->|否| X["403：無法識別店家"]
    D --> I{"Session 過期？"}
    F --> I
    H --> I
    I -->|是| Y["403：連結已過期"]
    I -->|否| Z
```

**白名單路徑：** `/admin/`, `/api/auth/`, `/static/`, `/api/v1/user/token/`, `/api/v1/user/register/`

---

## API 端點

### Products `/api/v1/product/`

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/products/` | 取得所有產品 |
| POST | `/products/add/` | 新增產品 |
| PUT | `/products/update/{id}/` | 更新產品 |
| DELETE | `/products/delete/{id}/` | 刪除產品 |
| POST | `/products/sync-storage/` | 同步雲端圖片 |
| GET | `/categories/` | 取得所有類別 |
| POST | `/categories/add` | 新增類別 |
| PUT | `/categories/update/{id}/` | 更新類別 |
| DELETE | `/categories/delete/{id}/` | 刪除類別 |
| GET | `/commons` | 取得通用設定資料 |
| GET | `/systemversion` | 取得系統版本 |

### Orders `/api/v1/order/`

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/` | 取得所有訂單 |
| POST | `/add/` | 新增訂單 |
| PUT | `/update/` | 更新訂單 |
| DELETE | `/delete/{id}/` | 刪除訂單 |
| GET | `/history/` | 取得歷史訂單 (by session_token) |
| POST | `/generate-session/` | 產生點餐 Session Token |
| POST | `/validate-token/` | 驗證點餐 Token |
| GET | `/summary/` | 營收統計報表 |

### Store `/api/v1/store/`

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/settings/` | 取得店家設定 |
| PUT | `/settings/` | 更新店家設定 |

### Users `/api/v1/user/`

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/me/` | 取得當前使用者資訊 |
| GET | `/check_auth/` | 檢查登入狀態 |
| GET | `/members/` | 取得會員列表 |
| POST | `/members/` | 新增會員 |
| PUT | `/members/{id}/` | 更新會員 |
| DELETE | `/members/{id}/` | 刪除會員 |
| POST | `/token/` | JWT 登入 |
| POST | `/token/refresh/` | 刷新 JWT Token |

---

## 點餐流程

```mermaid
sequenceDiagram
    participant Staff as 👨‍🍳 店員
    participant System as 🖥️ POS 系統
    participant Customer as 🧑 顧客

    Staff->>System: POST /order/generate-session/
    System-->>Staff: { token, qr_code_url }
    Staff->>Customer: 展示 QR Code
    Customer->>System: POST /order/validate-token/
    System-->>Customer: { valid: true, store_info }
    Customer->>System: GET /product/products/
    System-->>Customer: 產品列表 + 類別
    Customer->>System: POST /order/add/
    Note over System: OrderService 計算金額<br/>產生 order_sn 單號
    System-->>Customer: { order_sn: "20260223001" }
    System->>Staff: 推播新訂單通知
    Staff->>System: PUT /order/update/ (status: preparing)
    Staff->>System: PUT /order/update/ (status: finished)
```

---

## 訂單狀態機

```mermaid
stateDiagram-v2
    [*] --> pending: 顧客下單
    pending --> preparing: 店員開始製作
    pending --> cancelled: 顧客/店員取消
    preparing --> finished: 出餐完成
    finished --> [*]
    cancelled --> [*]
```

---

## 訂單編號規則

| 欄位 | 格式 | 範例 |
|------|------|------|
| `order_sn` | `YYYYMMDD` + 3 位流水號 | `20260223001` |

- 每日每店從 `001` 開始
- 使用 `select_for_update()` 防止並發重複
- 設有安全迴圈避免極罕見碰撞

---

## 環境變數

| 變數名稱 | 說明 | 預設值 |
|----------|------|--------|
| `DJANGO_SECRET_KEY` | Django Secret Key | — |
| `DEBUG` | 開發模式開關 | `false` |
| `USE_SQLITE_DATA` | 使用 SQLite 開發 | `false` |
| `DB_HOST` | PostgreSQL 主機位址 | — |
| `DB_PORT` | PostgreSQL 埠號 | `6543` |
| `DB_NAME` | 資料庫名稱 | `postgres` |
| `DB_USER` | 資料庫使用者 | — |
| `DB_PASSWORD` | 資料庫密碼 | — |
| `SUPABASE_URL` | Supabase 專案 URL | — |
| `SUPABASE_ANON_KEY` | Supabase Anon Key | — |
| `FIREBASE_STORAGE_BUCKET` | GCS Bucket 名稱 | — |
| `ALLOWED_HOSTS` | 允許的主機 (逗號分隔) | `localhost,127.0.0.1` |
| `FRONT_URL` | 前端網址 (CORS 用) | — |

---

## 快速啟動

```bash
# 1. 建立虛擬環境
python -m venv venv
source venv/bin/activate

# 2. 安裝依賴
pip install -r requirements.txt

# 3. 設定環境變數
cp .env.dev .env
# 編輯 .env 填入資料庫與 Supabase 設定

# 4. 執行遷移
python manage.py makemigrations
python manage.py migrate

# 5. 匯入資料 (可選)
python scripts/import_all_csv.py

# 6. 啟動伺服器
./run.exe
# 或
python manage.py runserver 0.0.0.0:8000

# 7. API 文件 (DEBUG 模式)
# http://localhost:8000/api/docs/
```

---

*文件版本: 2.0.0 | 最後更新: 2026-02-23*
