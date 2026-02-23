import React, { useState, useEffect, useMemo } from "react";
import useStore from "../store/useStore";

const OrderModal = ({ product, isOpen, onClose }) => {

  const { cart, addToCart, spicyList } = useStore();

  const [quantity, setQuantity] = useState(1);
  const [spicy, setSpicy] = useState("");
  const [selectedMainDishId, setSelectedMainDishId] = useState(null);

  const isSideDish = product?.category?.is_side_dish;

  const availableMainDishes = useMemo(() => {
    return cart.filter((item) => !item.isSideDish);
  }, [cart]);

  useEffect(() => {
    if (isOpen) {
      setQuantity(1);

      setSelectedMainDishId(null);
    }
  }, [isOpen, isSideDish]);

  useEffect(() => {
    if (spicyList.length > 0 && !spicy) {
      setSpicy(spicyList[0].value);
    }
  }, [spicyList, spicy]);

  const handleConfirm = () => {
    const orderDetail = {
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity: parseInt(quantity),
      total: product.price * quantity,
      isSideDish: isSideDish,

      attachedTo: isSideDish ? selectedMainDishId : null,
      spicy: isSideDish ? "" : spicy,
    };
    addToCart(orderDetail);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          {product?.image_url && (
            <div
              className="position-relative"
              style={{ height: "200px", width: "100%" }}
            >
              <img
                src={product.image_url}
                alt={product.name}
                className="w-100 h-100"
                style={{ objectFit: "cover" }}
              />
              <button
                type="button"

                className="btn-close bg-white p-2 rounded-circle shadow-lg position-absolute top-0 end-0 m-2 border border-secondary"
                onClick={onClose}
                style={{ zIndex: 10, opacity: 1 }}
              ></button>
            </div>
          )}

          <div
            className={`modal-header border-0 px-4 py-3 ${isSideDish ? "bg-info text-dark" : "bg-primary text-white"
              }`}
          >
            <h5 className="modal-title fw-bold">
              {isSideDish ? "🥗 副餐加點" : "🍔 餐點規格"}：{product?.name}
            </h5>
            {!product?.image_url && (
              <button
                type="button"
                className={`btn-close ${!isSideDish && "btn-close-white"}`}
                onClick={onClose}
              ></button>
            )}
          </div>

          <div className="modal-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="text-muted small">單價：${product.price}</span>
              <span className="badge bg-light text-dark border">
                {isSideDish ? "副餐" : "主餐"}
              </span>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-secondary">
                數量
              </label>
              <div className="d-flex align-items-center justify-content-center gap-4 bg-light p-2 rounded-3">
                <button
                  className="btn btn-white shadow-sm rounded-circle fw-bold"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <i className="bi bi-dash"></i>
                </button>
                <span className="h2 m-0 fw-bold px-3">{quantity}</span>
                <button
                  className="btn btn-white shadow-sm rounded-circle fw-bold"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <i className="bi bi-plus"></i>
                </button>
              </div>
            </div>

            {isSideDish && (
              <div className="mt-4">
                <label className="form-label small fw-bold text-primary mb-3">
                  請選擇要加入的主餐項目：
                </label>
                <div className="list-group shadow-sm">
                  {availableMainDishes.length > 0 ? (
                    availableMainDishes.map((mainItem) => (
                      <label
                        key={mainItem.cartId}
                        className={`list-group-item d-flex align-items-center gap-3 py-3 ${selectedMainDishId === mainItem.cartId
                          ? "bg-primary-subtle"
                          : ""
                          }`}
                        style={{ cursor: "pointer" }}
                      >
                        <input
                          className="form-check-input"
                          type="radio"
                          name="mainDishGroup"
                          checked={selectedMainDishId === mainItem.cartId}
                          onChange={() =>
                            setSelectedMainDishId(mainItem.cartId)
                          }
                        />
                        <div className="flex-grow-1">
                          <span className="fw-bold">{mainItem.name}</span>
                          <span className="text-muted small ms-2">
                            x{mainItem.quantity}份
                          </span>
                          {mainItem.spicy && (
                            <span className="badge bg-secondary ms-2">
                              {mainItem.spicy}
                            </span>
                          )}
                        </div>
                      </label>
                    ))
                  ) : (
                    <div className="list-group-item text-center py-4 text-muted small">
                      <i className="bi bi-exclamation-circle d-block mb-2 fs-4"></i>
                      目前購物車內沒有主餐，此項目將設為單點
                    </div>
                  )}

                  <label className="list-group-item d-flex align-items-center gap-3 py-3 bg-light">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="mainDishGroup"
                      checked={
                        selectedMainDishId === "standalone" ||
                        (availableMainDishes.length === 0 &&
                          selectedMainDishId === null)
                      }
                      onChange={() => setSelectedMainDishId(null)}
                    />
                    <span className="text-secondary fw-bold">
                      單獨出餐 (不掛載)
                    </span>
                  </label>
                </div>
              </div>
            )}
            {!isSideDish && (
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary">
                  辣度選擇
                </label>
                <div className="row g-2">
                  {spicyList.map((s, i) => (
                    <div className="col-6" key={i}>
                      <button
                        className={`btn w-100 py-2 ${spicy === s.value
                          ? "btn-primary shadow"
                          : "btn-outline-light text-dark border"
                          }`}
                        onClick={() => setSpicy(s.value)}
                      >
                        {s.value}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer border-0 p-4 pt-0">
            <button
              className={`btn btn-lg w-100 py-3 fw-bold shadow ${isSideDish ? "btn-info" : "btn-primary"
                }`}
              onClick={handleConfirm}
            >
              確認加入 — ${product.price * quantity}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderModal;
