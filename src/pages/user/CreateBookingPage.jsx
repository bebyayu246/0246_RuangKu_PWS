import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, CheckCircle2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card, { CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { roomService } from '../../services/roomService';
import { bookingService } from '../../services/bookingService';
import { getErrorMessage } from '../../services/api';
import { getTodayDateString } from '../../utils/formatters';

export default function CreateBookingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRoomId = searchParams.get('roomId') || '';
  const today = getTodayDateString();

  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [form, setForm] = useState({
    room_id: initialRoomId,
    tanggal_peminjaman: '',
    jam_mulai: '',
    jam_selesai: '',
    tujuan: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedBooking, setSubmittedBooking] = useState(null);

  useEffect(() => {
    roomService
      .getAll()
      .then((data) => setRooms(data))
      .catch((err) =>
        setSubmitError(getErrorMessage(err, 'Gagal memuat daftar ruangan.'))
      )
      .finally(() => setLoadingRooms(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.room_id) nextErrors.room_id = 'Silakan pilih ruangan terlebih dahulu.';
    if (!form.tanggal_peminjaman) {
      nextErrors.tanggal_peminjaman = 'Tanggal peminjaman wajib diisi.';
    } else if (form.tanggal_peminjaman < today) {
      nextErrors.tanggal_peminjaman =
        'Tanggal peminjaman tidak boleh kurang dari hari ini.';
    }
    if (!form.jam_mulai) nextErrors.jam_mulai = 'Jam mulai wajib diisi.';
    if (!form.jam_selesai) {
      nextErrors.jam_selesai = 'Jam selesai wajib diisi.';
    } else if (form.jam_mulai && form.jam_selesai <= form.jam_mulai) {
      nextErrors.jam_selesai = 'Jam selesai harus lebih besar dari jam mulai.';
    }
    if (!form.tujuan.trim()) {
      nextErrors.tujuan = 'Tujuan peminjaman wajib diisi.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await bookingService.create({
        room_id: Number(form.room_id),
        tanggal_peminjaman: form.tanggal_peminjaman,
        jam_mulai: form.jam_mulai,
        jam_selesai: form.jam_selesai,
        tujuan: form.tujuan.trim(),
      });
      setSubmittedBooking(res.data || form);
    } catch (err) {
      setSubmitError(
        getErrorMessage(err, 'Gagal mengajukan peminjaman ruangan.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRooms) {
    return <Loading text="Memuat daftar ruangan..." className="py-20" />;
  }

  if (submittedBooking) {
    const selectedRoom = rooms.find(
      (r) => String(r.id) === String(form.room_id)
    );
    return (
      <Card className="max-w-xl mx-auto text-center py-10">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#1F2937]">
          Pengajuan Berhasil Dikirim!
        </h2>
        <p className="text-sm text-[#6B7280] mt-2 max-w-md mx-auto">
          Pengajuan peminjaman untuk{' '}
          <span className="font-semibold text-[#1F2937]">
            {selectedRoom?.nama_ruangan || 'Ruangan'}
          </span>{' '}
          pada tanggal{' '}
          <span className="font-semibold">{form.tanggal_peminjaman}</span> (
          {form.jam_mulai} - {form.jam_selesai} WIB) sedang menunggu persetujuan admin.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setSubmittedBooking(null);
              setForm({
                room_id: '',
                tanggal_peminjaman: '',
                jam_mulai: '',
                jam_selesai: '',
                tujuan: '',
              });
            }}
          >
            Ajukan Lagi
          </Button>
          <Button onClick={() => navigate('/bookings')}>
            Lihat Riwayat Peminjaman
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengajuan Peminjaman"
        description="Lengkapi formulir berikut untuk mengajukan peminjaman ruangan Fapertek UMY."
        action={
          <Link to="/rooms">
            <Button variant="outline" icon={ArrowLeft}>
              Pilih dari Daftar Ruangan
            </Button>
          </Link>
        }
      />

      {submitError && <ErrorMessage message={submitError} />}

      <Card className="max-w-2xl">
        <CardHeader
          title="Formulir Peminjaman Ruangan"
          subtitle="Pastikan jadwal yang dipilih tidak bentrok dengan kegiatan lain"
        />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="room_id"
              className="block text-sm font-medium text-[#1F2937] mb-1.5"
            >
              Pilih Ruangan <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="room_id"
              name="room_id"
              value={form.room_id}
              onChange={handleChange}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1F2937] focus:outline-none focus:ring-4 ${
                errors.room_id
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#FECACA]'
                  : 'border-gray-200 focus:border-[#DC2626] focus:ring-[#FECACA]/70'
              }`}
            >
              <option value="">-- Pilih Ruangan --</option>
              {rooms
                .filter((r) => r.status === 'tersedia')
                .map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.nama_ruangan} ({room.building?.nama_gedung || '-'} • Kapasitas{' '}
                    {room.kapasitas})
                  </option>
                ))}
            </select>
            {errors.room_id && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.room_id}</p>
            )}
          </div>

          <Input
            label="Tanggal Peminjaman"
            name="tanggal_peminjaman"
            type="date"
            min={today}
            value={form.tanggal_peminjaman}
            onChange={handleChange}
            error={errors.tanggal_peminjaman}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Jam Mulai"
              name="jam_mulai"
              type="time"
              value={form.jam_mulai}
              onChange={handleChange}
              error={errors.jam_mulai}
              required
            />
            <Input
              label="Jam Selesai"
              name="jam_selesai"
              type="time"
              value={form.jam_selesai}
              onChange={handleChange}
              error={errors.jam_selesai}
              required
            />
          </div>

          <div>
            <label
              htmlFor="tujuan"
              className="block text-sm font-medium text-[#1F2937] mb-1.5"
            >
              Tujuan Peminjaman <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="tujuan"
              name="tujuan"
              rows={3}
              value={form.tujuan}
              onChange={handleChange}
              placeholder="Contoh: Rapat koordinasi panitia seminar nasional Fapertek"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#6B7280]/70 focus:outline-none focus:ring-4 ${
                errors.tujuan
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#FECACA]'
                  : 'border-gray-200 focus:border-[#DC2626] focus:ring-[#FECACA]/70'
              }`}
            />
            {errors.tujuan && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.tujuan}</p>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Batal
            </Button>
            <Button type="submit" loading={submitting} icon={CalendarCheck}>
              Ajukan Peminjaman
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
