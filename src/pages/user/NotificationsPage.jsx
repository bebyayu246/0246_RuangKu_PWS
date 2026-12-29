import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { notificationService } from '../../services/notificationService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getMyNotifications();
      setNotifications(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat notifikasi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, is_read: true } : item))
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menandai notifikasi.'));
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menandai semua notifikasi.'));
    }
  };

  if (loading) {
    return <Loading text="Memuat notifikasi..." className="py-20" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifikasi"
        description="Pemberitahuan terkait status pengajuan dan informasi peminjaman ruangan."
        badge={
          unreadCount > 0 ? (
            <Badge variant="primary">{unreadCount} Belum Dibaca</Badge>
          ) : (
            <Badge variant="neutral">Semua Dibaca</Badge>
          )
        }
        action={
          unreadCount > 0 && (
            <Button variant="outline" icon={CheckCheck} onClick={markAllAsRead}>
              Tandai Semua Dibaca
            </Button>
          )
        }
      />

      {error && <ErrorMessage message={error} onRetry={fetchNotifications} />}

      {notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={Bell}
            title="Belum ada notifikasi"
            description="Anda belum menerima pemberitahuan apa pun saat ini."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              className={
                notif.is_read
                  ? 'opacity-85'
                  : 'border-[#FECACA] bg-[#FFF1F2]/30'
              }
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      notif.is_read
                        ? 'bg-gray-100 text-[#6B7280]'
                        : 'bg-[#DC2626] text-white'
                    }`}
                  >
                    <Bell className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-[#1F2937]">
                        {notif.judul}
                      </h3>
                      <Badge variant="primary">{notif.tipe}</Badge>
                      {!notif.is_read && (
                        <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                      )}
                    </div>
                    <p className="text-sm text-[#6B7280] mt-1 leading-relaxed">
                      {notif.pesan}
                    </p>
                    <p className="text-xs text-[#6B7280]/80 mt-2">
                      {formatDate(notif.createdAt)}
                    </p>
                  </div>
                </div>

                {!notif.is_read && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => markAsRead(notif.id)}
                    className="shrink-0"
                  >
                    Tandai Dibaca
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
