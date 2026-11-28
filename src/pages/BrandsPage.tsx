import React, { useState, useEffect, useMemo } from 'react';
import { Award, Plus, Search, Pencil, Trash2, Loader2, Package, X } from 'lucide-react';
import { get, post, put, del } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../components/ui/dialog';

interface BrandRecord {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
  _count?: {
    products: number;
  };
}

export const BrandsPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [brands, setBrands] = useState<BrandRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandRecord | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<BrandRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const data = await get<BrandRecord[]>('/brands');
      setBrands(Array.isArray(data) ? data : []);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description || '').toLowerCase().includes(q)
    );
  }, [brands, search]);

  const openCreateModal = () => {
    setEditingBrand(null);
    setName('');
    setDescription('');
    setModalOpen(true);
  };

  const openEditModal = (brand: BrandRecord) => {
    setEditingBrand(brand);
    setName(brand.name);
    setDescription(brand.description || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Brand name is required');
      return;
    }

    setSaving(true);
    try {
      if (editingBrand) {
        const updated = await put<BrandRecord>(`/brands/${editingBrand.id}`, {
          name: name.trim(),
          description: description.trim() || null,
        });
        setBrands((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        toast.success(`Brand "${updated.name}" updated`);
      } else {
        const created = await post<BrandRecord>('/brands', {
          name: name.trim(),
          description: description.trim() || null,
        });
        setBrands((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success(`Brand "${created.name}" created`);
      }
      setModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save brand');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await del(`/brands/${deleteTarget.id}`);
      setBrands((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      toast.success(`Brand "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || 'Cannot delete brand');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Award className="size-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Garment Brands
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Manage Reliance in-house, Indian, and external supplier garment brands
            </p>
          </div>
        </div>

        {isAdmin && (
          <Button
            onClick={openCreateModal}
            className="h-10 min-h-[40px] sm:h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 text-xs font-semibold gap-1.5"
          >
            <Plus className="size-4" />
            Add Brand
          </Button>
        )}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-3">
        <div className="relative flex-1">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands by name or description..."
            className="pl-9 pr-9 h-9 text-sm rounded-xl"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
              title="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 px-2 shrink-0">
          {filteredBrands.length} Brand{filteredBrands.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-emerald-500" />
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-10 text-center">
          <Award className="size-10 mx-auto text-slate-300 dark:text-zinc-700 mb-3" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No Brands Found</h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            {search ? 'Try a different search term.' : 'Add your first garment brand to organize products.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  <th className="py-3 px-4">Brand Name</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-center">Products</th>
                  {isAdmin && <th className="py-3 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-sm">
                {filteredBrands.map((brand) => {
                  const productCount = brand._count?.products ?? 0;
                  return (
                    <tr
                      key={brand.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {brand.name}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        {brand.slug}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-zinc-400 max-w-xs truncate">
                        {brand.description || '—'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          <Package className="size-3" />
                          {productCount}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditModal(brand)}
                              className="h-8 px-2.5 text-xs rounded-lg"
                            >
                              <Pencil className="size-3.5 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteTarget(brand)}
                              className="h-8 px-2.5 text-xs rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Touch Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredBrands.map((brand) => {
              const productCount = brand._count?.products ?? 0;
              return (
                <div
                  key={brand.id}
                  className="bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                        {brand.name}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                        {brand.slug}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 shrink-0">
                      <Package className="size-3" />
                      {productCount}
                    </span>
                  </div>

                  {brand.description && (
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{brand.description}</p>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                      <Button
                        variant="outline"
                        onClick={() => openEditModal(brand)}
                        className="flex-1 h-10 min-h-[40px] text-xs rounded-xl"
                      >
                        <Pencil className="size-3.5 mr-1.5" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setDeleteTarget(brand)}
                        className="h-10 min-h-[40px] px-3 text-xs rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Add / Edit Brand Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800 shrink-0">
            <DialogTitle className="flex items-center gap-2 text-base font-bold">
              <Award className="size-4 text-emerald-500" />
              {editingBrand ? 'Edit Brand' : 'Add New Brand'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-zinc-400">
              {editingBrand
                ? 'Update brand details across linked products.'
                : 'Register a Reliance in-house, Indian, or external garment brand.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Brand Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Reliance Signature, Fabindia, Allen Solly"
                    className="h-9 text-sm pr-9"
                    autoFocus
                    required
                  />
                  {name && (
                    <button
                      type="button"
                      onClick={() => setName('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                      title="Clear brand name"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                {name.trim() && (() => {
                  const q = name.trim().toLowerCase();
                  const matches = brands.filter(
                    (b) => b.id !== editingBrand?.id && b.name.toLowerCase().includes(q)
                  );
                  if (matches.length === 0) return null;
                  const exactMatch = matches.some((b) => b.name.toLowerCase() === q);
                  return (
                    <p className={`mt-1 text-[11px] ${exactMatch ? 'text-rose-500 font-semibold' : 'text-slate-500 dark:text-zinc-400'}`}>
                      {exactMatch
                        ? `Brand "${name.trim()}" already exists.`
                        : `Similar existing brand${matches.length > 1 ? 's' : ''}: ${matches.slice(0, 3).map((b) => b.name).join(', ')}`}
                    </p>
                  );
                })()}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Description (Optional)
                </label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brand origin or supplier notes..."
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <DialogFooter className="px-5 py-3 bg-slate-50 dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 shrink-0 flex flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="h-10 min-h-[40px] sm:h-9"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="h-10 min-h-[40px] sm:h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {saving && <Loader2 className="size-3.5 animate-spin mr-1.5" />}
                {editingBrand ? 'Save Changes' : 'Create Brand'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800 shrink-0">
            <DialogTitle className="text-base font-bold text-rose-600 dark:text-rose-400">
              Delete Brand
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-zinc-400">
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
            </DialogDescription>
          </DialogHeader>

          <div className="p-5 text-xs text-slate-600 dark:text-zinc-400">
            {(deleteTarget?._count?.products ?? 0) > 0 ? (
              <p className="text-amber-600 dark:text-amber-400 font-medium">
                This brand is currently linked to {deleteTarget?._count?.products} product(s).
                Reassign those products before deleting.
              </p>
            ) : (
              <p>This action cannot be undone.</p>
            )}
          </div>

          <DialogFooter className="px-5 py-3 bg-slate-50 dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 shrink-0 flex flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="h-10 min-h-[40px] sm:h-9"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleDelete}
              className="h-10 min-h-[40px] sm:h-9"
            >
              {deleting && <Loader2 className="size-3.5 animate-spin mr-1.5" />}
              Delete Brand
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
