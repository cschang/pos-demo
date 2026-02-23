import React, { useState, useEffect } from "react";
import useStore from "../store/useStore";
import imageCompression from "browser-image-compression";
import { toast } from 'react-hot-toast';

const ProductFormModal = ({ isOpen, onClose, product, categories }) => {
    const { addProduct, updateProduct } = useStore();

    const [formData, setFormData] = useState({
        name: "",
        price: "",
        categoryId: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (product) {
                setFormData({
                    name: product.name,
                    price: product.price,
                    categoryId: product.category.id, 
                });
                setPreview(product.image_url);
                setImageFile(null);
            } else {
                setFormData({ name: "", price: "", categoryId: "" });
                setPreview(null);
                setImageFile(null);
            }
        }
    }, [isOpen, product]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const saveProductPromise = async () => {
            const data = new FormData();
            data.append("name", formData.name);
            data.append("price", formData.price);
            data.append("category", formData.categoryId);

            if (imageFile) {
                const options = {
                    maxSizeMB: 0.5,
                    maxWidthOrHeight: 1024,
                    useWebWorker: true,
                };
                const compressedFile = await imageCompression(imageFile, options);
                data.append("image", compressedFile, imageFile.name);
            }

            const response = product
                ? await updateProduct(product.id, data)
                : await addProduct(data);
            return response;
        };

        setIsSubmitting(true);

        toast.promise(saveProductPromise(), {
            loading: product ? '正在更新商品...' : '正在新增商品...',
            success: (res) => {
                onClose();
                return product ? '更新成功！' : '新增成功！';
            },
            error: (err) => {
                return `儲存失敗：${err.response?.data?.message || err.message}`;
            },
        }).finally(() => {
            setIsSubmitting(false);
        });
    };

    if (!isOpen) return null;

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
        >
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow-lg rounded-4">
                    <div className="modal-header p-4">
                        <h5 className="modal-title fw-bold">
                            {product ? "編輯產品" : "新增產品"}
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                        ></button>
                    </div>
                    <div className="modal-body p-4 pt-0">
                        <form id="productForm" onSubmit={handleSubmit}>
                            <div className="row mb-3 align-items-center">
                                <label className="col-3 form-label small fw-bold mb-0">產品名稱</label>
                                <div className="col-9">
                                    <input
                                        type="text"
                                        className="form-control"
                                        required
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                    />
                                </div>
                            </div>
                            <div className="row mb-3 align-items-center">
                                <label className="col-3 form-label small fw-bold mb-0">價格</label>
                                <div className="col-9">
                                    <input
                                        type="number"
                                        className="form-control"
                                        required
                                        value={formData.price}
                                        onChange={(e) =>
                                            setFormData({ ...formData, price: e.target.value })
                                        }
                                    />
                                </div>
                            </div>
                            <div className="row mb-3 align-items-center">
                                <label className="col-3 form-label small fw-bold mb-0">類別</label>
                                <div className="col-9">
                                    <select
                                        className="form-select"
                                        required
                                        value={formData.categoryId}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                categoryId: e.target.value,
                                            })
                                        }
                                    >
                                        <option value="">請選擇類別...</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label small fw-bold">產品圖片</label>

                                {(preview) && (
                                    <div
                                        className="mb-2 text-center border rounded-3 overflow-hidden bg-light"
                                        style={{ height: "150px" }}
                                    >
                                        <img
                                            src={preview}
                                            alt="預覽"
                                            className="h-100 object-fit-contain"
                                        />
                                    </div>
                                )}

                                <div className="d-flex flex-column gap-3">
                                    <div className="w-100">
                                        <label className="form-label small fw-bold text-muted mb-1">
                                            <i className="bi bi-camera-fill me-1"></i>拍照
                                        </label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept="image/*"
                                            capture="environment"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                    <div className="w-100">
                                        <label className="form-label small fw-bold text-muted mb-1">
                                            <i className="bi bi-image-fill me-1"></i>從相簿選擇
                                        </label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div className="modal-footer p-4 pt-0 border-top-0">
                        <button
                            type="submit"
                            form="productForm" 
                            className="btn btn-primary w-100 rounded-pill"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    處理中...
                                </>
                            ) : (
                                "儲存"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductFormModal;
