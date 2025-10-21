import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Clock, Users, DollarSign, CreditCard, Shield } from "lucide-react";
import { loansAPI, paymentsAPI, borrowersAPI, guarantorsAPI } from "@/services/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const Dashboard = () => {
  const { data: loans, isLoading: loansLoading } = useQuery({
    queryKey: ['loans'],
    queryFn: loansAPI.getAll,
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: paymentsAPI.getAll,
  });

  const { data: borrowers, isLoading: borrowersLoading } = useQuery({
    queryKey: ['borrowers'],
    queryFn: borrowersAPI.getAll,
  });

  const { data: guarantors, isLoading: guarantorsLoading } = useQuery({
    queryKey: ['guarantors'],
    queryFn: guarantorsAPI.getAll,
  });

  // Calculate stats
  const totalLoans = loans?.data?.length || 0;
  const activeLoans = loans?.data?.filter((loan: any) => loan.status === 'active').length || 0;
  const totalLoanAmount = loans?.data?.reduce((sum: number, loan: any) => sum + loan.amount, 0) || 0;
  const totalLoanAmountWithInterest = loans?.data?.reduce((sum: number, loan: any) => sum + (loan.monthlyPayment * loan.term), 0) || 0;
  const totalOutstandingBalance = loans?.data?.reduce((sum: number, loan: any) => sum + loan.remainingBalance, 0) || 0;
  const totalPayments = payments?.data?.reduce((sum: number, payment: any) => sum + payment.amount, 0) || 0;
  const pendingPayments = payments?.data?.filter((payment: any) => payment.status === 'pending').length || 0;
  const verifiedGuarantors = guarantors?.data?.filter((g: any) => g.status === 'verified').length || 0;

  // Prepare chart data
  const loanStatusData = [
    { name: 'Pending', value: loans?.data?.filter((loan: any) => loan.status === 'pending').length || 0, color: '#fbbf24' },
    { name: 'Approved', value: loans?.data?.filter((loan: any) => loan.status === 'approved').length || 0, color: '#3b82f6' },
    { name: 'Active', value: activeLoans, color: '#10b981' },
    { name: 'Completed', value: loans?.data?.filter((loan: any) => loan.status === 'completed').length || 0, color: '#8b5cf6' },
    { name: 'Defaulted', value: loans?.data?.filter((loan: any) => loan.status === 'defaulted').length || 0, color: '#ef4444' },
  ];

  const paymentStatusData = [
    { name: 'Completed', value: payments?.data?.filter((p: any) => p.status === 'completed').length || 0, color: '#10b981' },
    { name: 'Pending', value: pendingPayments, color: '#fbbf24' },
    { name: 'Overdue', value: payments?.data?.filter((p: any) => p.status === 'overdue').length || 0, color: '#ef4444' },
    { name: 'Failed', value: payments?.data?.filter((p: any) => p.status === 'failed').length || 0, color: '#6b7280' },
  ];

  // Monthly loan amounts (last 6 months)
  const monthlyLoanData = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = month.toLocaleString('default', { month: 'short' });
    const monthLoans = loans?.data?.filter((loan: any) => {
      const loanDate = new Date(loan.createdAt || loan.startDate);
      return loanDate.getMonth() === month.getMonth() && loanDate.getFullYear() === month.getFullYear();
    }) || [];
    const totalAmount = monthLoans.reduce((sum: number, loan: any) => sum + loan.amount, 0);
    monthlyLoanData.push({
      month: monthName,
      amount: totalAmount,
    });
  }

  // Monthly payments (last 6 months)
  const monthlyPaymentData = [];
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = month.toLocaleString('default', { month: 'short' });
    const monthPayments = payments?.data?.filter((payment: any) => {
      const paymentDate = new Date(payment.createdAt || payment.paymentDate);
      return paymentDate.getMonth() === month.getMonth() && paymentDate.getFullYear() === month.getFullYear();
    }) || [];
    const totalAmount = monthPayments.reduce((sum: number, payment: any) => sum + payment.amount, 0);
    monthlyPaymentData.push({
      month: monthName,
      amount: totalAmount,
    });
  }

  // Generate recent activity from actual data
  const generateRecentActivity = () => {
    const activities = [];

    // Add recent payments
    if (payments?.data) {
      const recentPayments = payments.data
        .filter((payment: any) => payment.status === 'completed')
        .sort((a: any, b: any) => new Date(b.createdAt || b.paymentDate).getTime() - new Date(a.createdAt || a.paymentDate).getTime())
        .slice(0, 2);

      recentPayments.forEach((payment: any) => {
        activities.push({
          id: `payment-${payment._id}`,
          action: "Payment Received",
          borrower: payment.loan?.borrower?.firstName + " " + payment.loan?.borrower?.lastName,
          amount: `KSH ${payment.amount.toLocaleString()}`,
          time: "Recently",
          type: "success"
        });
      });
    }

    // Add recent loans
    if (loans?.data) {
      const recentLoans = loans.data
        .filter((loan: any) => loan.status === 'approved' || loan.status === 'active')
        .sort((a: any, b: any) => new Date(b.createdAt || b.startDate).getTime() - new Date(a.createdAt || a.startDate).getTime())
        .slice(0, 1);

      recentLoans.forEach((loan: any) => {
        activities.push({
          id: `loan-${loan._id}`,
          action: "New Loan Approved",
          borrower: loan.borrower?.firstName + " " + loan.borrower?.lastName,
          amount: `KSH ${loan.amount.toLocaleString()}`,
          time: "Recently",
          type: "info"
        });
      });
    }

    // Add overdue payments
    if (payments?.data) {
      const overduePayments = payments.data
        .filter((payment: any) => payment.status === 'overdue' || payment.status === 'failed')
        .slice(0, 1);

      overduePayments.forEach((payment: any) => {
        activities.push({
          id: `overdue-${payment._id}`,
          action: "Payment Overdue",
          borrower: payment.loan?.borrower?.firstName + " " + payment.loan?.borrower?.lastName,
          amount: `KSH ${payment.amount.toLocaleString()}`,
          time: "Recently",
          type: "warning"
        });
      });
    }

    // Add recent guarantors
    if (guarantors?.data) {
      const recentGuarantors = guarantors.data
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 1);

      recentGuarantors.forEach((guarantor: any) => {
        activities.push({
          id: `guarantor-${guarantor._id}`,
          action: "Guarantor Added",
          borrower: guarantor.borrower?.firstName + " " + guarantor.borrower?.lastName,
          amount: "-",
          time: "Recently",
          type: "info"
        });
      });
    }

    return activities.slice(0, 4); // Limit to 4 activities
  };

  const recentActivity = generateRecentActivity();

  const StatCard = ({ title, value, icon: Icon, color, isLoading }: any) => (
    <Card className="shadow-soft">
      <CardContent className="p-6">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-20" />
              </>
            ) : (
              <>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-sm text-muted-foreground">{title}</p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your loan portfolio overview.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Borrowers"
            value={borrowers?.data?.length || 0}
            icon={Users}
            color="bg-blue-500"
            isLoading={borrowersLoading}
          />
          <StatCard
            title="Active Loans"
            value={activeLoans}
            icon={CreditCard}
            color="bg-green-500"
            isLoading={loansLoading}
          />
          <StatCard
            title="Total Loan Amount (Principal)"
            value={`KSH ${(totalLoanAmount / 1000).toFixed(0)}K`}
            icon={DollarSign}
            color="bg-purple-500"
            isLoading={loansLoading}
          />
          <StatCard
            title="Total Loan Amount (with Interest)"
            value={`KSH ${(totalLoanAmountWithInterest / 1000).toFixed(0)}K`}
            icon={TrendingUp}
            color="bg-indigo-500"
            isLoading={loansLoading}
          />
        </div>

        {/* Additional Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Outstanding Balance (with Interest)"
            value={`KSH ${(totalOutstandingBalance / 1000).toFixed(0)}K`}
            icon={Clock}
            color="bg-red-500"
            isLoading={loansLoading}
          />
          <StatCard
            title="Total Payments Collected"
            value={`KSH ${(totalPayments / 1000).toFixed(0)}K`}
            icon={TrendingDown}
            color="bg-emerald-500"
            isLoading={paymentsLoading}
          />
          <StatCard
            title="Pending Payments"
            value={pendingPayments}
            icon={Clock}
            color="bg-yellow-500"
            isLoading={paymentsLoading}
          />
          <StatCard
            title="Verified Guarantors"
            value={verifiedGuarantors}
            icon={Shield}
            color="bg-orange-500"
            isLoading={guarantorsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Loan Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={loanStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {loanStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Payment Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {paymentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Monthly Loan Amounts</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyLoanData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`KSH ${value.toLocaleString()}`, 'Amount']} />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Monthly Payment Collections</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyPaymentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`KSH ${value.toLocaleString()}`, 'Amount']} />
                  <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{activity.action}</p>
                        <p className="text-sm text-muted-foreground">{activity.borrower}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">{activity.amount}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No recent activity to display</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Payment Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Total Payments Collected</span>
                    <span className="text-sm font-semibold text-success flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      KSH {totalPayments.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-success h-2 rounded-full" style={{ width: totalPayments > 0 ? '75%' : '0%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Pending Payments</span>
                    <span className="text-sm font-semibold text-warning flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {pendingPayments}
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-warning h-2 rounded-full" style={{ width: pendingPayments > 0 ? '25%' : '0%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Loan Approval Rate</span>
                    <span className="text-sm font-semibold text-primary flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      {totalLoans > 0 ? Math.round((activeLoans / totalLoans) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${totalLoans > 0 ? (activeLoans / totalLoans) * 100 : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
