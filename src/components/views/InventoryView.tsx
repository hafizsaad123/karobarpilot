import React, { useState } from 'react';
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Tag,
  Layers,
  ArrowRight,
  SlidersHorizontal,
  Trash2,
  Edit2,
  Save,
} from 'lucide-react';
import { Product, InventoryMovement, AppLanguage, Store } from '../../types';
import { StockAdjustmentModal } from '../modals/StockAdjustmentModal';
import { repository } from '../../lib/storage/repository';

interface Props {
  store: Store;
  products: Product[];
  movements: InventoryMovement[];
  language: AppLanguage;
  onOpenAddProduct: () => void;
  onToast: (msg: string, type?: 'success' | 'warning' | 'error') => void;
}

export const InventoryView: React.FC<Props> = ({
  store,
  products,
  movements,
  language,
  onOpenAddProduct,
  onToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState<Product | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editCostPrice, setEditCostPrice] = useState(0);
  const [editSalePrice, setEditSalePrice] = useState(0);

  const currencySymbol = store.settings?.currencySymbol || store.currency || 'Rs.';

  const filteredProducts = products.filter((prod) => {
    const totalQty = prod.variants.reduce((sum, v) => sum + v.quantity, 0);
    const reorderLevel = prod.variants[0]?.reorderLevel || store.settings?.defaultLowStockThreshold || 3;
    const isLow = totalQty <= reorderLevel;

    if (filterLowStockOnly && !isLow) return false;

    return (
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const startEdit = (p: Product) => {
    setEditingProductId(p.id);
    setEditName(p.name);
    setEditCategory(p.category);
    setEditCostPrice(p.costPrice);
    setEditSalePrice(p.salePrice);
  };

  const saveEdit = (pId: string) => {
    repository.updateProduct(pId, {
      name: editName.trim(),
      category: editCategory.trim(),
      costPrice: editCostPrice,
      salePrice: editSalePrice,
    });
    setEditingProductId(null);
    onToast('Product updated successfully.', 'success');
  };

  const handleDeleteProduct = (pId: string) => {
    if (window.confirm('Are you sure you want to remove this product from your inventory?')) {
      repository.deleteProduct(pId);
      onToast('Product removed.', 'success');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Inventory & Stock Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Real-time stock tracking, cost prices, reorder alerts, and audit logs for {store.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddProduct}
          className="px-4 py-2.5 bg-[#123B5D] hover:bg-[#1D6B87] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-transform active:scale-95 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Product</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search product name, category, SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#1D6B87] outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              filterLowStockOnly
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Items Only</span>
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 text-xs">
          No products found. Click <strong>+ Add Product</strong> to add items to your store inventory.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => {
            const variant = product.variants[0];
            const stock = variant?.quantity || 0;
            const reorderLevel = variant?.reorderLevel || store.settings?.defaultLowStockThreshold || 3;
            const isLow = stock <= reorderLevel;
            const isEditing = editingProductId === product.id;

            return (
              <div
                key={product.id}
                className={`bg-white p-5 rounded-3xl border shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all ${
                  isLow ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-mono font-bold">
                      {product.sku}
                    </span>
                    <div className="flex items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                          isLow ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isLow && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                        {isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                          className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full p-1.5 text-xs font-bold bg-slate-50 border border-slate-300 rounded-lg"
                        placeholder="Product name"
                      />
                      <input
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full p-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                        placeholder="Category"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-500">Sale Price</label>
                          <input
                            type="number"
                            value={editSalePrice}
                            onChange={(e) => setEditSalePrice(parseFloat(e.target.value) || 0)}
                            className="w-full p-1 text-xs font-bold bg-slate-50 border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500">Cost Price</label>
                          <input
                            type="number"
                            value={editCostPrice}
                            onChange={(e) => setEditCostPrice(parseFloat(e.target.value) || 0)}
                            className="w-full p-1 text-xs font-bold bg-slate-50 border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => saveEdit(product.id)}
                          className="px-2 py-1 bg-emerald-600 text-white rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Save className="w-3 h-3" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProductId(null)}
                          className="px-2 py-1 bg-slate-200 text-slate-700 rounded-md text-[11px] font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{product.name}</h3>
                      <div className="text-[11px] text-slate-500 mt-0.5">{product.category}</div>

                      {/* Stock & Pricing */}
                      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <div className="text-[10px] text-slate-500 font-semibold">Sale Price</div>
                          <div className="font-bold text-[#123B5D]">{currencySymbol} {product.salePrice.toLocaleString()}</div>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <div className="text-[10px] text-slate-500 font-semibold">Cost Price</div>
                          <div className="font-bold text-slate-700">{currencySymbol} {product.costPrice.toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="mt-2.5 p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Available Units:</span>
                        <span className={`text-base font-black ${isLow ? 'text-rose-700' : 'text-slate-900'}`}>
                          {stock} <span className="text-xs font-normal text-slate-500">pcs</span>
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Adjust Stock Button & Delete */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProductForAdjust(product)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-[#EAF6F7] hover:text-[#123B5D] text-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" /> Adjust Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete Product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stock Movement History Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#1D6B87]" />
          <h2 className="font-bold text-slate-900 text-base">Inventory Movement Logs</h2>
        </div>

        <div className="overflow-x-auto">
          {movements.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">No inventory movements recorded yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3 pl-4">Timestamp</th>
                  <th className="p-3">Product</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Change</th>
                  <th className="p-3">Remaining</th>
                  <th className="p-3 pr-4">Reason / Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.slice(0, 10).map((mov) => {
                  const prod = products.find((p) => p.id === mov.productId);
                  const isPositive = mov.quantityChange > 0;
                  return (
                    <tr key={mov.id} className="hover:bg-slate-50/70">
                      <td className="p-3 pl-4 text-slate-400 font-mono text-[11px]">
                        {new Date(mov.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="p-3 font-semibold text-slate-900">{prod?.name || 'Product'}</td>
                      <td className="p-3">
                        <span className="capitalize font-medium text-slate-600 px-2 py-0.5 bg-slate-100 rounded-md">
                          {mov.type}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`font-bold flex items-center gap-0.5 ${
                            isPositive ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {isPositive ? `+${mov.quantityChange}` : mov.quantityChange}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-800">{mov.newQuantity} units</td>
                      <td className="p-3 pr-4 text-slate-500 max-w-xs truncate">{mov.reason}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {selectedProductForAdjust && (
        <StockAdjustmentModal
          isOpen={!!selectedProductForAdjust}
          onClose={() => setSelectedProductForAdjust(null)}
          product={selectedProductForAdjust}
          language={language}
          onSuccess={(msg) => {
            onToast(msg, 'success');
            setSelectedProductForAdjust(null);
          }}
        />
      )}
    </div>
  );
};
