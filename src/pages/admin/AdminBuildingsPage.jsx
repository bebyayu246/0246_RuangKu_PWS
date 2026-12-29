import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { buildingService } from '../../services/buildingService';
import { getErrorMessage } from '../../services/api';

const INITIAL_FORM = { nama_gedung: '', lokasi: '', deskripsi: '' };

export default function AdminBuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchBuildings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await buildingService.getAll();
      setBuildings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat data gedung.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return buildings;
    return buildings.filter(
      (b) =>
        b.nama_gedung?.toLowerCase().includes(q) ||
        b.lokasi?.toLowerCase().includes(q)
    );
  }, [buildings, search]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      nama_gedung: item.nama_gedung || '',
      lokasi: item.lokasi || '',
      deskripsi: item.deskripsi || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingItem) {
        await buildingService.update(editingItem.id, form);
      } else {
        await buildingService.create(form);
      }
      setModalOpen(false);
      await fetchBuildings();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data gedung.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await buildingService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchBuildings();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus gedung.'));
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'nama_gedung',
      label: 'Nama Gedung',
      render: (row) => (
        <span className="font-semibold text-[#1F2937]">{row.nama_gedung}</span>
      ),
    },
    { key: 'lokasi', label: 'Lokasi' },
    {
      key: 'deskripsi',
      label: 'Deskripsi',
      render: (row) => (
        <p className="text-sm text-[#6B7280] max-w-sm truncate">
          {row.deskripsi || '-'}
        </p>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Pencil}
            onClick={() => openEdit(row)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={Trash2}
            onClick={() => setDeleteTarget(row)}
            className="text-[#DC2626]"
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Gedung"
        description="Tambah, lihat, edit, dan hapus data gedung Fapertek UMY."
        action={
          <Button icon={Plus} onClick={openCreate}>
            Tambah Gedung
          </Button>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchBuildings} />}

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama gedung atau lokasi..."
          />
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Gedung' : 'Tambah Gedung'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}
          <Input
            label="Nama Gedung"
            value={form.nama_gedung}
            onChange={(e) => setForm({ ...form, nama_gedung: e.target.value })}
            placeholder="Contoh: Gedung Teknik Terpadu"
            required
          />
          <Input
            label="Lokasi"
            value={form.lokasi}
            onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
            placeholder="Contoh: Blok E Kampus Terpadu UMY"
            required
          />
          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Deskripsi <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Deskripsi singkat gedung..."
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={saving}>
              {editingItem ? 'Simpan Perubahan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Hapus Gedung"
        message={`Apakah Anda yakin ingin menghapus ${deleteTarget?.nama_gedung}?`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
}
