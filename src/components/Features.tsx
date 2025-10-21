import { Card, CardContent } from "@/components/ui/card";
import { Users, FileText, CreditCard, UserCheck, BarChart3, Bell } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Borrower Management",
    description: "Complete borrower profiles with document management and verification tracking.",
  },
  {
    icon: FileText,
    title: "Loan Processing",
    description: "Streamlined loan application, approval, and disbursement workflow.",
  },
  {
    icon: CreditCard,
    title: "Payment Tracking",
    description: "Real-time payment monitoring with automated balance calculations.",
  },
  {
    icon: UserCheck,
    title: "Guarantor System",
    description: "Comprehensive guarantor records with digital document storage.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "Detailed insights into loan performance and borrower behavior.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Automated reminders for payments, reviews, and important deadlines.",
  },
];

const Features = () => {
  return (
    <section className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Everything You Need to Manage Loans
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Powerful features designed to simplify loan management and improve operational efficiency
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <Card key={index} className="shadow-soft hover:shadow-medium transition-all duration-300 group">
            <CardContent className="p-6">
              <div className="p-3 rounded-lg bg-gradient-primary w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default Features;
