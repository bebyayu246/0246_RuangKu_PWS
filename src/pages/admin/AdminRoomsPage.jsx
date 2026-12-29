import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { roomService } from '../../services/roomService';
import { buildingService } from '../../services/buildingService';
import { facilityService } from '../../services/facilityService';
import { roomFacilityService } from '../../services/roomFacilityService';
import { getErrorMessage } from '../../services/api';

const INITIAL_FORM = {
  building_id: '',
  nama_ruangan: '',
  kapasitas: '',
  deskripsi: '',
  status: 'tersedia',
};

function validateRoomMatchesBuilding(roomName, buildingName) {
  if (!roomName || !buildingName) return '';
  const buildingCodeMatch = buildingName.trim().match(/\b([A-Za-z]+\d+)\b/);
  const roomCodeMatch = roomName.trim().match(/^([A-Za-z]+\d+)(?:[.\-\s]|$)/);

  if (buildingCodeMatch && roomCodeMatch) {
    const buildingCode = buildingCodeMatch[1].toUpperCase();
    const roomCode = roomCodeMatch[1].toUpperCase();
    if (buildingCode !== roomCode) {
      return `Nama ruangan dengan kode "${roomCode}" tidak sesuai dengan gedung "${buildingName}" (${buildingCode}).`;
    }
  }
  return '';
}

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [selectedFacilityIds, setSelectedFacilityIds] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomsData, buildingsData, facilitiesData] = await Promise.all([
        roomService.getAll(),
        buildingService.getAll(),
        facilityService.getAll(),
      ]);
      setRooms(roomsData);
      setBuildings(buildingsData);
      setFacilities(facilitiesData);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat data ruangan.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rooms;
    return rooms.filter(
      (r) =>
        r.nama_ruangan?.toLowerCase().includes(q) ||
        r.building?.nama_gedung?.toLowerCase().includes(q)
    );
  }, [rooms, search]);

  const openCreate = () => {
    setEditingItem(null);
    setForm({
      ...INITIAL_FORM,
      building_id: buildings[0]?.id ? String(buildings[0].id) : '',
    });
    setSelectedFacilityIds([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      building_id: String(item.building_id || ''),
      nama_ruangan: item.nama_ruangan || '',
      kapasitas: String(item.kapasitas || ''),
      deskripsi: item.deskripsi || '',
      status: item.status || 'tersedia',
    });
    setSelectedFacilityIds((item.facilities || []).map((f) => f.id));
    setFormError('');
    setModalOpen(true);
  };

  const toggleFacility = (facilityId) => {
    setSelectedFacilityIds((prev) =>
      prev.includes(facilityId)
        ? prev.filter((id) => id !== facilityId)
        : [...prev, facilityId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const selectedBuilding = buildings.find(
      (b) => String(b.id) === String(form.building_id)
    );
    const mismatchError = validateRoomMatchesBuilding(
      form.nama_ruangan,
      selectedBuilding?.nama_gedung
    );
    if (mismatchError) {
      setFormError(mismatchError);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        building_id: Number(form.building_id),
        nama_ruangan: form.nama_ruangan.trim(),
        kapasitas: Number(form.kapasitas),
        deskripsi: form.deskripsi.trim() || null,
        status: form.status,
      };
      let roomId = editingItem?.id;
      if (editingItem) {
        await roomService.update(editingItem.id, payload);
      } else {
        const res = await roomService.create(payload);
        roomId = res.data?.id;
      }

      if (roomId) {
        await roomFacilityService.updateRoomFacilities(
          roomId,
          selectedFacilityIds
        );
      }

      setModalOpen(false);
      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data ruangan.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await roomService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus ruangan.'));
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'nama_ruangan',
      label: 'Nama Ruangan',
      render: (row) => (
        <span className="font-semibold text-[#1F2937]">{row.nama_ruangan}</span>
      ),
    },
    {
      key: 'building',
      label: 'Gedung',
      render: (row) => row.building?.nama_gedung || '-',
    },
    {
      key: 'kapasitas',
      label: 'Kapasitas',
      render: (row) => `${row.kapasitas} orang`,
    },
    {
      key: 'facilities',
      label: 'Fasilitas',
      render: (row) =>
        row.facilities?.length > 0 ? (
          <div className="flex flex-wrap gap-1 max-w-xs">
            {row.facilities.map((f) => (
              <span
                key={f.id}
                className="px-2 py-0.5 rounded-md bg-[#FFF1F2] text-[#991B1B] text-[11px] font-medium"
              >
                {f.nama_fasilitas}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-[#6B7280]">Belum ada</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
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
        title="Kelola Ruangan"
        description="Tambah, lihat, edit, hapus ruangan serta atur fasilitas setiap ruangan."
        action={
          <Button icon={Plus} onClick={openCreate}>
            Tambah Ruangan
          </Button>
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchData} />}

      <Card padding="p-4">
        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Cari nama ruangan atau gedung..."
          />
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Ruangan' : 'Tambah Ruangan'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}
          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Gedung <span className="text-[#DC2626]">*</span>
            </label>
            <select
              value={form.building_id}
              onChange={(e) => setForm({ ...form, building_id: e.target.value })}
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
            >
              <option value="">-- Pilih Gedung --</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama_gedung}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Nama Ruangan"
            value={form.nama_ruangan}
            onChange={(e) => setForm({ ...form, nama_ruangan: e.target.value })}
            placeholder="Contoh: F2.001 atau Lab Komputer"
            helperText="Jika menggunakan kode gedung (misal F2.001), pastikan sesuai dengan gedung yang dipilih."
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Kapasitas (Orang)"
              type="number"
              min="1"
              value={form.kapasitas}
              onChange={(e) => setForm({ ...form, kapasitas: e.target.value })}
              placeholder="40"
              required
            />
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
              >
                <option value="tersedia">Tersedia</option>
                <option value="tidak_tersedia">Tidak Tersedia</option>
              </select>
            </div>
          </div>
          <Input
            label="Deskripsi"
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Deskripsi singkat ruangan (opsional)"
          />

          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#1F2937] mb-2">
              <Sparkles className="w-4 h-4 text-[#DC2626]" />
              Fasilitas Ruangan
            </label>
            {facilities.length === 0 ? (
              <p className="text-xs text-[#6B7280] bg-[#FFF1F2]/60 p-3 rounded-xl border border-red-100">
                Belum ada master fasilitas. Tambahkan terlebih dahulu di menu{' '}
                <span className="font-semibold">Kelola Fasilitas</span>.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 rounded-xl border border-gray-200 bg-[#FFF1F2]/30">
                {facilities.map((facility) => {
                  const checked = selectedFacilityIds.includes(facility.id);
                  return (
                    <label
                      key={facility.id}
                      className={`flex items-center gap-2.5 p-2 rounded-lg text-xs cursor-pointer border transition-colors ${
                        checked
                          ? 'bg-white border-[#DC2626] text-[#991B1B] font-medium'
                          : 'bg-white/70 border-transparent text-[#1F2937] hover:border-[#FECACA]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFacility(facility.id)}
                        className="accent-[#DC2626] w-4 h-4 rounded"
                      />
                      <span className="truncate">{facility.nama_fasilitas}</span>
                    </label>
                  );
                })}
              </div>
            )}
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
        title="Hapus Ruangan"
        message={`Apakah Anda yakin ingin menghapus ${deleteTarget?.nama_ruangan}?`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
}
