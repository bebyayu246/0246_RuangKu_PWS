import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { bookingService } from '../../services/bookingService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime } from '../../utils/formatters';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailItem, setDetailItem] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null); // { item, nextStatus, title, requireNote }
  const [catatanAdmin, setCatatanAdmin] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getAll();
      setBookings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar peminjaman.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchesSearch =
        !q ||
        b.user?.nama?.toLowerCase().includes(q) ||
        b.room?.nama_ruangan?.toLowerCase().includes(q) ||
        b.tujuan?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, search, statusFilter]);

  const openReviewModal = (item, nextStatus, title, requireNote = false) => {
    setReviewError('');
    setCatatanAdmin('');
    setReviewTarget({ item, nextStatus, title, requireNote });
  };

  const handleConfirmReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;

    const trimmedNote = catatanAdmin.trim();
    if (reviewTarget.requireNote) {
      if (!trimmedNote) {
        setReviewError('Alasan penolakan wajib diisi.');
        return;
      }
      if (!/[a-zA-Z]{3,}/.test(trimmedNote) || trimmedNote.length < 5) {
        setReviewError(
          'Alasan penolakan harus berupa kalimat yang jelas (tidak boleh hanya angka).'
        );
        return;
      }
    }

    setSubmitting(true);
    setReviewError('');
    try {
      await bookingService.review(reviewTarget.item.id, {
        status: reviewTarget.nextStatus,
        catatan_admin: catatanAdmin.trim() || null,
      });
      setReviewTarget(null);
      await fetchBookings();
    } catch (err) {
      setReviewError(getErrorMessage(err, 'Gagal memproses pengajuan.'));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'Pemohon',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#1F2937]">
            {row.user?.nama || '-'}
          </p>
          <p className="text-xs text-[#6B7280]">{row.user?.email || '-'}</p>
        </div>
      ),
    },
    {
      key: 'room',
      label: 'Ruangan',
      render: (row) => (
        <div>
          <p className="font-medium text-[#1F2937]">
            {row.room?.nama_ruangan || '-'}
          </p>
          <p className="text-xs text-[#6B7280]">
            {row.room?.building?.nama_gedung || '-'}
          </p>
        </div>
      ),
    },
    {
      key: 'tanggal_peminjaman',
      label: 'Jadwal',
      render: (row) => (
        <div className="whitespace-nowrap">
          <p className="text-sm text-[#1F2937]">
            {formatDate(row.tanggal_peminjaman)}
          </p>
          <p className="text-xs text-[#6B7280]">
            {formatTime(row.jam_mulai)} - {formatTime(row.jam_selesai)} WIB
          </p>
        </div>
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
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            size="sm"
            variant="ghost"
            icon={Eye}
            onClick={() => setDetailItem(row)}
          >
            Detail
          </Button>
          {row.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={Check}
                onClick={() =>
                  openReviewModal(row, 'approved', 'Setujui Peminjaman', false)
                }
              >
                Setujui
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={X}
                onClick={() =>
                  openReviewModal(row, 'rejected', 'Tolak Peminjaman', true)
                }
                className="text-[#DC2626]"
              >
                Tolak
              </Button>
            </>
          )}
          {row.status === 'cancellation_requested' && (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={Check}
                onClick={() =>
                  openReviewModal(
                    row,
                    'cancelled',
                    'Setujui Pembatalan Peminjaman',
                    false
                  )
                }
              >
                Setujui Batal
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={X}
                onClick={() =>
                  openReviewModal(
                    row,
                    'approved',
                    'Tolak Permintaan Pembatalan',
                    true
                  )
                }
                className="text-[#DC2626]"
              >
                Tolak Batal
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelola Peminjaman"
        description="Tinjau pengajuan peminjaman ruangan yang masuk serta lihat riwayatnya."
      />

      {error && <ErrorMessage message={error} onRetry={fetchBookings} />}

      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Cari pemohon, ruangan, atau keperluan..."
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
            aria-label="Filter status peminjaman"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu (Pending)</option>
            <option value="approved">Disetujui (Approved)</option>
            <option value="rejected">Ditolak (Rejected)</option>
            <option value="cancelled">Dibatalkan (Cancelled)</option>
            <option value="cancellation_requested">
              Menunggu Pembatalan
            </option>
          </select>
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={filtered} loading={loading} />
      </Card>

      <Modal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Pengajuan Peminjaman"
        footer={
          <Button variant="outline" onClick={() => setDetailItem(null)}>
            Tutup
          </Button>
        }
      >
        {detailItem && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-[#6B7280]">Status</span>
              <Badge status={detailItem.status} />
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Pemohon</p>
              <p className="font-semibold text-[#1F2937]">
                {detailItem.user?.nama || '-'} ({detailItem.user?.email || '-'})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Ruangan</p>
              <p className="font-medium text-[#1F2937]">
                {detailItem.room?.nama_ruangan || '-'} —{' '}
                {detailItem.room?.building?.nama_gedung || '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Jadwal</p>
              <p className="text-[#1F2937]">
                {formatDate(detailItem.tanggal_peminjaman)} (
                {formatTime(detailItem.jam_mulai)} -{' '}
                {formatTime(detailItem.jam_selesai)} WIB)
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Keperluan</p>
              <p className="text-[#1F2937] mt-0.5">{detailItem.tujuan}</p>
            </div>
            {detailItem.catatan_admin && (
              <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECACA]">
                <p className="text-xs font-semibold text-[#991B1B]">
                  Catatan Admin
                </p>
                <p className="text-sm text-[#1F2937] mt-0.5">
                  {detailItem.catatan_admin}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={reviewTarget?.title || 'Proses Pengajuan'}
        subtitle={`${reviewTarget?.item?.room?.nama_ruangan || ''} • ${
          reviewTarget?.item?.user?.nama || ''
        }`}
      >
        <form onSubmit={handleConfirmReview} className="space-y-4">
          {reviewError && <ErrorMessage message={reviewError} />}
          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Catatan Admin{' '}
              {reviewTarget?.requireNote ? (
                <span className="text-[#DC2626]">* (Wajib diisi)</span>
              ) : (
                <span className="text-xs text-[#6B7280]">(Opsional)</span>
              )}
            </label>
            <textarea
              rows={3}
              value={catatanAdmin}
              onChange={(e) => setCatatanAdmin(e.target.value)}
              placeholder={
                reviewTarget?.requireNote
                  ? 'Tuliskan alasan penolakan...'
                  : 'Tambahkan catatan untuk pemohon jika perlu...'
              }
              required={reviewTarget?.requireNote}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReviewTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant={reviewTarget?.requireNote ? 'danger' : 'primary'}
              loading={submitting}
            >
              Konfirmasi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
