import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Clock,
  DoorOpen,
  PlusCircle,
  Users,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/bookingService';
import { roomService } from '../../services/roomService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime, getGreetingByTime } from '../../utils/formatters';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const greeting = getGreetingByTime();

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [myBookings, allRooms] = await Promise.all([
        bookingService.getMyBookings(),
        roomService.getAll(),
      ]);
      setBookings(myBookings);
      setRooms(allRooms);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat data dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const activeCount = bookings.filter((b) =>
    ['approved', 'cancellation_requested'].includes(b.status)
  ).length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  const bookingColumns = [
    {
      key: 'room',
      label: 'Ruangan',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#1F2937]">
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
      label: 'Tanggal & Jam',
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
      key: 'tujuan',
      label: 'Tujuan',
      render: (row) => (
        <p className="text-sm text-[#6B7280] max-w-xs truncate">{row.tujuan}</p>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
  ];

  if (loading) {
    return <Loading text="Memuat dashboard..." className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, ${user?.nama || user?.name || 'Pengguna'}!`}
        description="Pantau ketersediaan ruangan Fapertek UMY dan kelola pengajuan peminjaman Anda."
        action={
          <Link to="/bookings/create">
            <Button icon={PlusCircle}>Ajukan Peminjaman</Button>
          </Link>
        }
      />

      {error && (
        <ErrorMessage message={error} onRetry={fetchDashboard} />
      )}

      {/* Statistik Peminjaman */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Jumlah Ruangan"
          value={rooms.length}
          subtitle="Tersedia di Fapertek UMY"
          icon={DoorOpen}
          accent="red"
        />
        <StatCard
          title="Peminjaman Aktif"
          value={activeCount}
          subtitle="Jadwal telah disetujui"
          icon={CalendarCheck}
          accent="emerald"
        />
        <StatCard
          title="Menunggu Persetujuan"
          value={pendingCount}
          subtitle="Sedang ditinjau admin"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Total Riwayat"
          value={bookings.length}
          subtitle="Seluruh pengajuan Anda"
          icon={Building2}
          accent="darkRed"
        />
      </div>

      {/* Quick Action Banner */}
      <Card className="bg-gradient-to-r from-[#DC2626] to-[#991B1B] text-white border-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">
              Butuh ruangan untuk kuliah, rapat, atau kegiatan himpunan?
            </h2>
            <p className="text-sm text-red-100 mt-1">
              Cek jadwal ruangan yang tersedia dan ajukan peminjaman dalam beberapa langkah mudah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/rooms">
              <Button
                variant="outline"
                className="bg-white/10 border-white/30 text-white hover:bg-white hover:text-[#991B1B]"
                icon={DoorOpen}
              >
                Lihat Ruangan
              </Button>
            </Link>
            <Link to="/bookings/create">
              <Button
                variant="outline"
                className="bg-white text-[#991B1B] border-white hover:bg-red-50"
                icon={PlusCircle}
              >
                Pinjam Sekarang
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Konten Utama: Peminjaman Terbaru & Ruangan Populer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Peminjaman Terbaru"
            subtitle="Daftar pengajuan peminjaman ruangan terakhir Anda"
            action={
              <Link
                to="/bookings"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:text-[#991B1B]"
              >
                Lihat Semua
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <Table
            columns={bookingColumns}
            data={bookings.slice(0, 5)}
            emptyTitle="Belum ada peminjaman"
            emptyDescription="Anda belum mengajukan peminjaman ruangan."
          />
        </Card>

        <Card>
          <CardHeader
            title="Daftar Ruangan"
            subtitle="Ruangan di lingkungan Fapertek"
            action={
              <Link
                to="/rooms"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:text-[#991B1B]"
              >
                Semua
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="space-y-3">
            {rooms.slice(0, 4).map((room) => (
              <div
                key={room.id}
                className="p-3.5 rounded-xl border border-gray-100 hover:border-[#FECACA] hover:bg-[#FFF1F2]/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-[#1F2937]">
                      {room.nama_ruangan}
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {room.building?.nama_gedung || '-'}
                    </p>
                  </div>
                  <Badge status={room.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#DC2626]" />
                    Kapasitas {room.kapasitas} orang
                  </span>
                  <Link
                    to={`/rooms/${room.id}`}
                    className="font-semibold text-[#DC2626] hover:underline"
                  >
                    Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
