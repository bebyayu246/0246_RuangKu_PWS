import { Link } from 'react-router-dom';
import { ArrowLeft, Wrench } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

export default function PlaceholderPage({
  title,
  description,
  backTo = '/dashboard',
  backLabel = 'Kembali ke Dashboard',
}) {
  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        badge={<Badge variant="primary">Tahap 2</Badge>}
      />
      <Card className="py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-semibold text-[#1F2937]">
            Halaman {title} Siap Dikembangkan
          </h3>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Rute dan layout halaman ini sudah disiapkan pada fondasi Tahap 1.
            Detail fitur dan komponennya akan dilengkapi pada Tahap 2.
          </p>
          <div className="mt-6">
            <Link to={backTo}>
              <Button variant="outline" icon={ArrowLeft}>
                {backLabel}
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
