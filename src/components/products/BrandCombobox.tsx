import React, { useState } from 'react';
import { Check, ChevronsUpDown, Plus, Award, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { post } from '../../lib/api';
import { toast } from 'react-toastify';

export interface BrandOption {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
}

interface BrandComboboxProps {
  brands: BrandOption[];
  value: number | null;
  onChange: (brandId: number | null) => void;
  onBrandCreated: (newBrand: BrandOption) => void;
}

export const BrandCombobox: React.FC<BrandComboboxProps> = ({
  brands,
  value,
  onChange,
  onBrandCreated,
}) => {
  const [openDropdown, setOpenDropdown] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');

  const selectedBrand = brands.find((b) => b.id === value);
  const filtered = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      toast.error('Brand name is required');
      return;
    }

    setCreating(true);
    try {
      const created = await post<BrandOption>('/brands', {
        name: brandName.trim(),
        description: brandDesc.trim() || undefined,
        isActive: true,
      });

      toast.success(`Brand "${created.name}" created!`);
      onBrandCreated(created);
      onChange(created.id);
      setBrandName('');
      setBrandDesc('');
      setShowModal(false);
      setOpenDropdown(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create brand');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpenDropdown(!openDropdown)}
        className="flex h-9 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm transition-colors hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
      >
        <span className="truncate">
          {selectedBrand ? selectedBrand.name : 'Select or add brand (optional)...'}
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
      </button>

      {/* Dropdown Popover */}
      {openDropdown && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(false)} />
          <div className="absolute left-0 top-full z-50 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden">
            <div className="p-2 border-b border-slate-100 dark:border-zinc-800">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brands..."
                className="h-8 text-xs rounded-lg"
                autoFocus
              />
            </div>

            <div className="max-h-48 overflow-y-auto p-1">
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setOpenDropdown(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  value === null
                    ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-slate-500 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-900'
                }`}
              >
                <span>No Brand / Unbranded</span>
                {value === null && <Check className="size-3.5 text-emerald-500" />}
              </button>

              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-zinc-500">
                  No matching brands found
                </div>
              ) : (
                filtered.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onChange(b.id);
                      setOpenDropdown(false);
                      setSearch('');
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      value === b.id
                        ? 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <span className="truncate">{b.name}</span>
                    {value === b.id && <Check className="size-3.5 text-emerald-500 shrink-0" />}
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-slate-100 dark:border-zinc-800 p-1.5 bg-slate-50 dark:bg-zinc-900/60">
              <button
                type="button"
                onClick={() => {
                  setBrandName(search.trim());
                  setShowModal(true);
                  setOpenDropdown(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30 transition-colors"
              >
                <Plus className="size-3.5" />
                <span>Quick Add Brand{search.trim() ? `: "${search.trim()}"` : ''}</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Quick Add Brand Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden flex flex-col max-h-[90vh]">
          <DialogHeader className="px-5 py-4 border-b border-slate-100 dark:border-zinc-800 shrink-0">
            <DialogTitle className="flex items-center gap-2 text-base font-bold">
              <Award className="size-4 text-emerald-500" />
              Add New Brand
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-zinc-400">
              Create an in-house, Indian, or external garment brand.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateBrand} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Brand Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., Reliance Signature, Fabindia, Allen Solly"
                  className="h-9 text-sm"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Description (Optional)
                </label>
                <Input
                  value={brandDesc}
                  onChange={(e) => setBrandDesc(e.target.value)}
                  placeholder="Origin or brand notes..."
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <DialogFooter className="px-5 py-3 bg-slate-50 dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 shrink-0 flex flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowModal(false)}
                className="h-10 min-h-[40px] sm:h-9"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="h-10 min-h-[40px] sm:h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {creating && <Loader2 className="size-3.5 animate-spin mr-1.5" />}
                Save Brand
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
