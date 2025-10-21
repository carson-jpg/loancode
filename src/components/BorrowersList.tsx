import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, UserPlus, MoreVertical } from "lucide-react";

const borrowers = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+1 234 567 8900",
    totalLoans: "KSH 45,000",
    activeLoans: 2,
    status: "good",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@email.com",
    phone: "+1 234 567 8901",
    totalLoans: "KSH 32,500",
    activeLoans: 1,
    status: "good",
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    phone: "+1 234 567 8902",
    totalLoans: "KSH 58,200",
    activeLoans: 3,
    status: "review",
  },
  {
    id: 4,
    name: "David Park",
    email: "david.p@email.com",
    phone: "+1 234 567 8903",
    totalLoans: "KSH 28,900",
    activeLoans: 1,
    status: "good",
  },
  {
    id: 5,
    name: "Lisa Anderson",
    email: "lisa.a@email.com",
    phone: "+1 234 567 8904",
    totalLoans: "KSH 41,750",
    activeLoans: 2,
    status: "overdue",
  },
];

const BorrowersList = () => {
  return (
    <section className="container mx-auto px-4 py-12">
      <Card className="shadow-medium">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="text-2xl font-bold">Borrowers Directory</CardTitle>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search borrowers..." 
                  className="pl-9"
                />
              </div>
              <Button variant="hero" className="gap-2">
                <UserPlus className="h-4 w-4" />
                Add Borrower
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                    Borrower
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                    Contact
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                    Total Loans
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                    Active
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {borrowers.map((borrower) => (
                  <tr key={borrower.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-foreground">{borrower.name}</p>
                        <p className="text-sm text-muted-foreground md:hidden">{borrower.email}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 hidden md:table-cell">
                      <div>
                        <p className="text-sm text-foreground">{borrower.email}</p>
                        <p className="text-xs text-muted-foreground">{borrower.phone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-foreground">{borrower.totalLoans}</p>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="secondary">{borrower.activeLoans} loans</Badge>
                    </td>
                    <td className="py-4 px-4">
                      <Badge 
                        variant={
                          borrower.status === "good" 
                            ? "default" 
                            : borrower.status === "overdue" 
                            ? "destructive" 
                            : "secondary"
                        }
                        className={
                          borrower.status === "good" 
                            ? "bg-success text-success-foreground"
                            : borrower.status === "review"
                            ? "bg-warning text-warning-foreground"
                            : ""
                        }
                      >
                        {borrower.status === "good" ? "Good Standing" : 
                         borrower.status === "review" ? "Under Review" : 
                         "Overdue"}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default BorrowersList;
