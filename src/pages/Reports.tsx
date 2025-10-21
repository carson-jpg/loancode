import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download, TrendingUp, Calendar, BarChart3, Users, DollarSign, AlertTriangle } from "lucide-react";
import { reportsAPI, loansAPI, paymentsAPI, borrowersAPI, guarantorsAPI } from "@/services/api";
import { useForm } from "react-hook-form";

const Reports = () => {
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const { data: reports, isLoading: reportsLoading, refetch: refetchReports } = useQuery({
    queryKey: ['reports'],
    queryFn: reportsAPI.getAll,
  });

  const { data: loans } = useQuery({
    queryKey: ['loans'],
    queryFn: loansAPI.getAll,
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: paymentsAPI.getAll,
  });

  const { data: borrowers } = useQuery({
    queryKey: ['borrowers'],
    queryFn: borrowersAPI.getAll,
  });

  const { data: guarantors } = useQuery({
    queryKey: ['guarantors'],
    queryFn: guarantorsAPI.getAll,
  });

  // Generate dynamic report types based on current data
  const generateReportTypes = () => {
    const now = new Date();
    const currentMonth = now.toLocaleString('default', { month: 'long' });
    const currentYear = now.getFullYear();
    const currentQuarter = `Q${Math.floor(now.getMonth() / 3) + 1} ${currentYear}`;

    // Calculate some stats for descriptions
    const totalLoans = loans?.data?.length || 0;
    const activeLoans = loans?.data?.filter((loan: any) => loan.status === 'active').length || 0;
    const totalPayments = payments?.data?.length || 0;
    const completedPayments = payments?.data?.filter((payment: any) => payment.status === 'completed').length || 0;
    const overduePayments = payments?.data?.filter((payment: any) => payment.status === 'overdue').length || 0;
    const totalBorrowers = borrowers?.data?.length || 0;
    const verifiedGuarantors = guarantors?.data?.filter((g: any) => g.status === 'verified').length || 0;
    const totalGuarantors = guarantors?.data?.length || 0;

    return [
      {
        title: "Monthly Performance Report",
        description: `Complete overview of loan portfolio performance for ${currentMonth} ${currentYear} (${activeLoans} active loans)`,
        icon: TrendingUp,
        period: `${currentMonth} ${currentYear}`,
        color: "bg-primary/10 text-primary",
        type: "monthly_performance",
      },
      {
        title: "Payment Collection Report",
        description: `Detailed breakdown of all payments received (${completedPayments} completed) and outstanding balances`,
        icon: FileText,
        period: "Last 30 days",
        color: "bg-success/10 text-success",
        type: "payment_collection",
      },
      {
        title: "Borrower Activity Report",
        description: `Summary of borrower activity (${totalBorrowers} total), new loans, and repayment behavior`,
        icon: Users,
        period: currentQuarter,
        color: "bg-info/10 text-info",
        type: "borrower_activity",
      },
      {
        title: "Overdue Loans Report",
        description: `List of all overdue payments (${overduePayments} overdue) with borrower contact information`,
        icon: AlertTriangle,
        period: "Current",
        color: "bg-warning/10 text-warning",
        type: "overdue_loans",
      },
      {
        title: "Annual Financial Summary",
        description: `Comprehensive financial report for ${currentYear} (${totalLoans} total loans)`,
        icon: Calendar,
        period: currentYear.toString(),
        color: "bg-accent/10 text-accent",
        type: "annual_financial",
      },
      {
        title: "Guarantor Verification Report",
        description: `Status of all guarantor documents (${verifiedGuarantors}/${totalGuarantors} verified) and verification progress`,
        icon: FileText,
        period: "Current",
        color: "bg-secondary",
        type: "guarantor_verification",
      },
    ];
  };

  const reportTypes = generateReportTypes();

  const generateReport = async (reportType: string, startDate?: string, endDate?: string, paymentId?: string) => {
    try {
      const response = await reportsAPI.generate({
        type: reportType,
        startDate,
        endDate,
        paymentId,
      });

      // Trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      refetchReports();
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const onCustomSubmit = async (data: any) => {
    try {
      await generateReport(data.reportType, data.startDate, data.endDate);
      setIsCustomDialogOpen(false);
      reset();
    } catch (error) {
      console.error('Error creating custom report:', error);
    }
  };

  const totalReports = reports?.data?.length || 0;
  const totalDownloads = reports?.data?.reduce((sum: number, report: any) => sum + (report.downloads || 0), 0) || 0;
  const thisMonthReports = reports?.data?.filter((report: any) => {
    const reportDate = new Date(report.createdAt);
    const now = new Date();
    return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear();
  }).length || 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Reports</h1>
          <p className="text-muted-foreground">Generate and download comprehensive business reports.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {reportsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalReports}</p>
                      <p className="text-sm text-muted-foreground">Reports Generated</p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-success/10">
                  <Download className="h-6 w-6 text-success" />
                </div>
                <div>
                  {reportsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalDownloads}</p>
                      <p className="text-sm text-muted-foreground">Total Downloads</p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-info/10">
                  <Calendar className="h-6 w-6 text-info" />
                </div>
                <div>
                  {reportsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-20" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{thisMonthReports}</p>
                      <p className="text-sm text-muted-foreground">This Month</p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-medium mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Available Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {reportTypes.map((report, index) => (
                <Card key={index} className="shadow-soft hover:shadow-medium transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-lg ${report.color}`}>
                        <report.icon className="h-6 w-6" />
                      </div>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        {report.period}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{report.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{report.description}</p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => generateReport(report.type)}
                      >
                        Generate
                      </Button>
                      <Button
                        variant="hero"
                        size="sm"
                        className="flex-1 gap-2"
                        onClick={() => generateReport(report.type)}
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Custom Report Generator</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Need a specific report? Use our custom report generator to create tailored reports based on your exact requirements.
              </p>
              <Dialog open={isCustomDialogOpen} onOpenChange={setIsCustomDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="hero" className="gap-2">
                    <FileText className="h-4 w-4" />
                    Create Custom Report
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Generate Custom Report</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit(onCustomSubmit)} className="space-y-4">
                    <div>
                      <Label htmlFor="reportType">Report Type</Label>
                      <Select onValueChange={(value) => setValue("reportType", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select report type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly_performance">Monthly Performance</SelectItem>
                          <SelectItem value="payment_collection">Payment Collection</SelectItem>
                          <SelectItem value="borrower_activity">Borrower Activity</SelectItem>
                          <SelectItem value="overdue_loans">Overdue Loans</SelectItem>
                          <SelectItem value="annual_financial">Annual Financial</SelectItem>
                          <SelectItem value="guarantor_verification">Guarantor Verification</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input type="date" {...register("startDate", { required: true })} />
                      </div>
                      <div>
                        <Label htmlFor="endDate">End Date</Label>
                        <Input type="date" {...register("endDate", { required: true })} />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsCustomDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Generate Report</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Reports;
