import { Card, CardContent } from "@/components/ui/card";
import { Users, DollarSign, TrendingUp, AlertCircle } from "lucide-react";

const stats = [
  {
    label: "Active Borrowers",
    value: "156",
    change: "+12.5%",
    icon: Users,
    trend: "up",
    color: "text-info",
  },
  {
    label: "Total Loans",
    value: "KSH 2.4M",
    change: "+18.2%",
    icon: DollarSign,
    trend: "up",
    color: "text-success",
  },
  {
    label: "Collection Rate",
    value: "94.8%",
    change: "+2.3%",
    icon: TrendingUp,
    trend: "up",
    color: "text-success",
  },
  {
    label: "Pending Reviews",
    value: "23",
    change: "-5 today",
    icon: AlertCircle,
    trend: "down",
    color: "text-warning",
  },
];

const StatsCards = () => {
  return (
    <section className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="shadow-soft hover:shadow-medium transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-success' : 'text-muted-foreground'}`}>
                  {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-1">{stat.value}</h3>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default StatsCards;
