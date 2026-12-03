import { CalendarDays, Package, Users, Vote } from "lucide-react";

export default function AdminDashboard() {
  const cards = [
    { title: "Total Event", value: "—", icon: CalendarDays },
    { title: "Total Kandidat", value: "—", icon: Users },
    { title: "Total Produk", value: "—", icon: Package },
    { title: "Total Suara", value: "—", icon: Vote },
  ];

  return (
    <div className="page-container">
      <section className="page-title">
        <h1>Dashboard overview</h1>
        <p>Kelola aktivitas dan informasi event voting.</p>
      </section>

      <div className="admin-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="admin-stat-card" key={card.title}>
              <div className="sidebar-icon">
                <Icon size={23} />
              </div>
              <span>{card.title}</span>
              <strong>{card.value}</strong>
            </div>
          );
        })}
      </div>

      <div className="admin-notice">
        <h3>Pengelolaan event</h3>
        <p>
          Tampilan dashboard sudah disiapkan. Untuk mengaktifkan
          pengelolaan event, kandidat, dan produk, backend perlu
          ditambahkan endpoint CRUD khusus admin.
        </p>
      </div>
    </div>
  );
}