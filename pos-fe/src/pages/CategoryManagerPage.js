import React, { useState, useEffect } from "react";
import useStore from "../store/useStore";
import LoadingOverlay from '../components/LoadingOverlay';
import { toast } from 'react-hot-toast';

const CategoryPage = () => {

  const {
    categories,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    isLoading,
  } = useStore();

  const [newCat, setNewCat] = useState("");
  const [newColor, setNewColor] = useState("#0d6efd");
  const [newIsSideDish, setNewIsSideDish] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    color_code: "",
    is_side_dish: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {

    if (categories.length === 0) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  const handleAdd = async () => {
    if (!newCat.trim()) return;
    setIsSubmitting(true);

    const params = new URLSearchParams();
    params.append("name", newCat.trim());
    params.append("color_code", newColor);
    params.append("is_side_dish", newIsSideDish);

    const promise = addCategory(params);

    toast.promise(promise, {
      loading: '正在建立分類...',
      success: '分類建立成功！',
      error: '建立失敗，請稍後再試',
    });

    try {
      await promise;

      setNewCat("");
      setNewColor("#0d6efd");
      setNewIsSideDish(false);

    } catch (err) {
      console.error("API 報錯了:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id) => {
    setIsSubmitting(true);
    const params = new URLSearchParams();
    params.append("name", editData.name);
    params.append("color_code", editData.color_code);
    params.append("is_side_dish", editData.is_side_dish);

    const promise = updateCategory(id, params);

    toast.promise(promise, {
      loading: '正在更新分類...',
      success: '分類更新成功！',
      error: '更新失敗，請檢查網路或稍後再試',
    });

    try {
      await promise;

      setEditingId(null);

    } catch (err) {
      console.error("更新失敗的詳細原因:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {

    if (!window.confirm("確定要刪除嗎？若此類別下有產品將無法刪除。")) return;
    setIsSubmitting(true);
    const promise = deleteCategory(id);

    toast.promise(promise, {
      loading: '正在刪除分類...',
      success: '分類刪除成功！',
      error: '刪除失敗，請檢查該類別是否仍有商品',
    });

    try {
      await promise;

    } catch (err) {
      console.error("刪除操作失敗:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-3 p-md-4">
      <LoadingOverlay show={isSubmitting} message="處理中..." />
      <div className="mb-4 mb-md-5">
        <h2 className="fw-bold text-dark fs-3 fs-md-2">類別管理</h2>
        <p className="text-muted small mb-0">管理您的商品分類，設定代表顏色以便快速辨識。</p>
      </div>

      <div className="row g-3 g-md-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-2 p-md-4">
            <h6 className="fw-bold mb-2 mb-md-4 d-none d-md-block">新增分類</h6>

            <div className="row g-2">
              <div className="col-8 col-md-12 mb-1 mb-md-3">
                <label className="form-label d-md-block d-none small fw-bold text-secondary">分類名稱</label>
                <input
                  type="text"
                  className="form-control form-control-sm border-light bg-light py-2"
                  placeholder="名稱 (如：冷飲)"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                />
              </div>

              <div className="col-4 col-md-12 mb-1 mb-md-3">
                <label className="form-label d-md-block d-none small fw-bold text-secondary">顏色</label>
                <div className="d-flex align-items-center bg-light p-1 rounded-3 h-100 h-md-auto">
                  <input
                    type="color"
                    className="form-control-color border-0 p-0 bg-transparent w-100"
                    style={{ height: "31px" }}
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-12 col-md-12 mb-2 mb-md-4">
                <div className="form-check form-switch bg-light px-2 py-1 rounded-3 d-flex align-items-center justify-content-between" style={{ minHeight: '38px' }}>
                  <label className="form-check-label small fw-bold text-secondary ms-1" htmlFor="newIsSideDish">
                    副餐
                  </label>
                  <input
                    className="form-check-input mt-0"
                    type="checkbox"
                    role="switch"
                    id="newIsSideDish"
                    checked={newIsSideDish}
                    onChange={(e) => setNewIsSideDish(e.target.checked)}
                  />
                </div>
              </div>

              <div className="col-12">
                <button
                  className="btn btn-primary w-100 rounded-pill fw-bold shadow-sm py-2"
                  onClick={handleAdd}
                >
                  建立分類
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="card-header bg-white p-3 p-md-4 border-0 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">目前所有類別</h5>
              <span className="badge bg-light text-dark rounded-pill px-3 py-2 border">共 {categories.length} 個</span>
            </div>

            <div className="d-none d-lg-block">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3 border-0">顏色</th>
                    <th className="py-3 border-0">類別名稱</th>
                    <th className="py-3 border-0">副餐</th>
                    <th className="py-3 border-0 text-end px-4">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan="4" className="text-center py-5">載入中...</td></tr>
                  ) : (
                    categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="px-4">
                          {editingId === cat.id ? (
                            <input type="color" className="form-control-color border-0 p-0" value={editData.color_code} onChange={(e) => setEditData({ ...editData, color_code: e.target.value })} />
                          ) : (
                            <div style={{ width: "32px", height: "32px", backgroundColor: cat.color_code, borderRadius: "8px" }} />
                          )}
                        </td>
                        <td className="fw-bold">
                          {editingId === cat.id ? (
                            <input type="text" className="form-control form-control-sm" value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} />
                          ) : cat.name}
                        </td>
                        <td>
                          {editingId === cat.id ? (
                            <div className="form-check form-switch"><input className="form-check-input" type="checkbox" checked={editData.is_side_dish || false} onChange={(e) => setEditData({ ...editData, is_side_dish: e.target.checked })} /></div>
                          ) : (
                            <span className={`badge rounded-pill ${cat.is_side_dish ? 'bg-info text-dark' : 'bg-light text-muted border'}`}>{cat.is_side_dish ? '是' : '否'}</span>
                          )}
                        </td>
                        <td className="text-end px-4">
                          {editingId === cat.id ? (
                            <div className="btn-group"><button className="btn btn-sm btn-success" onClick={() => handleUpdate(cat.id)}>儲存</button><button className="btn btn-sm btn-light" onClick={() => setEditingId(null)}>取消</button></div>
                          ) : (
                            <div className="btn-group">
                              <button className="btn btn-sm btn-outline-light text-secondary border-0" onClick={() => { setEditingId(cat.id); setEditData({ name: cat.name, color_code: cat.color_code, is_side_dish: cat.is_side_dish }); }}><i className="bi bi-pencil-square"></i></button>
                              <button className="btn btn-sm btn-outline-light text-danger border-0" onClick={() => handleDelete(cat.id)}><i className="bi bi-trash3"></i></button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="d-lg-none p-2 p-md-3 bg-light">
              <div className="d-flex flex-column gap-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-white p-3 rounded-4 shadow-sm">
                    {editingId === cat.id ? (

                      <div className="row g-2">
                        <div className="col-3"><input type="color" className="form-control form-control-color w-100" value={editData.color_code} onChange={(e) => setEditData({ ...editData, color_code: e.target.value })} /></div>
                        <div className="col-9"><input type="text" className="form-control form-control-sm" value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} /></div>
                        <div className="col-12 d-flex justify-content-between align-items-center mt-2">
                          <div className="form-check form-switch"><input className="form-check-input" type="checkbox" checked={editData.is_side_dish} onChange={(e) => setEditData({ ...editData, is_side_dish: e.target.checked })} /><label className="small ms-1">副餐</label></div>
                          <div className="btn-group"><button className="btn btn-sm btn-success px-3" onClick={() => handleUpdate(cat.id)}>儲存</button><button className="btn btn-sm btn-light" onClick={() => setEditingId(null)}>取消</button></div>
                        </div>
                      </div>
                    ) : (

                      <div className="d-flex align-items-center">
                        <div className="rounded-3 shadow-sm me-3" style={{ width: "40px", height: "40px", backgroundColor: cat.color_code }} />
                        <div className="flex-grow-1">
                          <div className="fw-bold text-dark">{cat.name}</div>
                          {cat.is_side_dish && <span className="badge bg-info text-dark" style={{ fontSize: '10px' }}>副餐</span>}
                        </div>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-light text-primary rounded-circle" onClick={() => { setEditingId(cat.id); setEditData({ name: cat.name, color_code: cat.color_code, is_side_dish: cat.is_side_dish }); }}><i className="bi bi-pencil-square"></i></button>
                          <button className="btn btn-sm btn-light text-danger rounded-circle" onClick={() => handleDelete(cat.id)}><i className="bi bi-trash3"></i></button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
