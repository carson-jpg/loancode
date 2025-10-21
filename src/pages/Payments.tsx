import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, CreditCard, DollarSign, Calendar, CheckCircle, XCircle, Receipt, Printer } from "lucide-react";
import { paymentsAPI, loansAPI, reportsAPI } from "@/services/api";
import { useForm } from "react-hook-form";

const Payments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const { data: payments, isLoading: paymentsLoading, refetch: refetchPayments } = useQuery({
    queryKey: ['payments'],
    queryFn: paymentsAPI.getAll,
  });

  const { data: loans, isLoading: loansLoading } = useQuery({
    queryKey: ['loans'],
    queryFn: loansAPI.getAll,
  });

  const filteredPayments = payments?.data?.filter((payment: any) => {
    const matchesSearch = payment.loan?.borrower?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.loan?.borrower?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const onSubmit = async (data: any) => {
    try {
      const response = await paymentsAPI.create({
        loan: data.loanId,
        amount: parseFloat(data.amount),
        paymentMethod: data.paymentMethod,
        paymentDate: data.paymentDate,
        notes: data.notes,
      });
      setIsAddDialogOpen(false);
      reset();
      refetchPayments();

      // Auto-generate receipt for the new payment
      if (response.data?.payment?._id) {
        setTimeout(() => {
          printPaymentDetails(response.data.payment._id);
        }, 1000); // Increased delay to ensure balance is updated
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      // TODO: Add proper error handling with toast notification
    }
  };

  const updatePaymentStatus = async (paymentId: string, status: string) => {
    try {
      await paymentsAPI.update(paymentId, { status });
      refetchPayments();
    } catch (error) {
      console.error('Error updating payment status:', error);
    }
  };

  const generateReceipt = async (paymentId: string) => {
    try {
      const response = await reportsAPI.generate({
        type: 'receipt',
        paymentId,
      });

      // Trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt_${paymentId}_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error generating receipt:', error);
      alert('Failed to generate receipt. Please try again.');
    }
  };

  const printPaymentDetails = async (paymentId: string) => {
    try {
      const response = await reportsAPI.generate({
        type: 'receipt',
        paymentId: paymentId
      });
      const receiptData = response.data;

      // Create printable HTML content from JSON data
      const printContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="text-align: center; color: #333; border-bottom: 2px solid #333; padding-bottom: 10px;">PAYMENT RECEIPT</h1>

          <div style="margin: 20px 0;">
            <h2 style="color: #666;">Receipt Details</h2>
            <p><strong>Receipt Number:</strong> ${receiptData.receiptNumber}</p>
            <p><strong>Payment Date:</strong> ${new Date(receiptData.paymentDate).toLocaleDateString()}</p>
            <p><strong>Payment Method:</strong> ${receiptData.paymentMethod.replace('_', ' ').toUpperCase()}</p>
            <p><strong>Amount Paid:</strong> KSH ${receiptData.amount.toLocaleString()}</p>
            <p><strong>Status:</strong> ${receiptData.status.toUpperCase()}</p>
          </div>

          <div style="margin: 20px 0;">
            <h2 style="color: #666;">Borrower Information</h2>
            <p><strong>Name:</strong> ${receiptData.borrower.name}</p>
            <p><strong>Email:</strong> ${receiptData.borrower.email}</p>
            <p><strong>Phone:</strong> ${receiptData.borrower.phone}</p>
          </div>

          <div style="margin: 20px 0;">
            <h2 style="color: #666;">Loan Information</h2>
            <p><strong>Loan ID:</strong> ${receiptData.loan.loanId}</p>
            <p><strong>Principal Amount:</strong> KSH ${receiptData.loan.principalAmount.toLocaleString()}</p>
            <p><strong>Total Amount (with Interest):</strong> KSH ${receiptData.loan.totalAmountWithInterest.toLocaleString()}</p>
            <p><strong>Interest Rate:</strong> ${receiptData.loan.interestRate}%</p>
            <p><strong>Monthly Payment:</strong> KSH ${receiptData.loan.monthlyPayment.toLocaleString()}</p>
            <p><strong>Outstanding Balance (with Interest):</strong> KSH ${receiptData.loan.remainingBalanceWithInterest?.toLocaleString() || receiptData.loan.remainingBalance.toLocaleString()}</p>
          </div>

          ${receiptData.notes ? `<div style="margin: 20px 0;">
            <h2 style="color: #666;">Notes</h2>
            <p>${receiptData.notes}</p>
          </div>` : ''}

          <div style="margin-top: 40px; text-align: center; color: #666; border-top: 1px solid #ccc; padding-top: 20px;">
            <p>Thank you for your payment!</p>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>
        </div>
      `;

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Payment Receipt - ${receiptData.receiptNumber}</title>
              <style>
                body { margin: 0; padding: 20px; }
                @media print {
                  body { margin: 0; }
                }
              </style>
            </head>
            <body>
              ${printContent}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      }
    } catch (error) {
      console.error('Error generating print receipt:', error);
      alert('Failed to generate print receipt. Please try again.');
    }
  };

  const totalPayments = payments?.data?.length || 0;
  const completedPayments = payments?.data?.filter((payment: any) => payment.status === 'completed').length || 0;
  const pendingPayments = payments?.data?.filter((payment: any) => payment.status === 'pending').length || 0;
  const totalPaymentAmount = payments?.data?.reduce((sum: number, payment: any) => sum + payment.amount, 0) || 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-destructive text-destructive-foreground">Failed</Badge>;
      case 'processing':
        return <Badge className="bg-info text-info-foreground">Processing</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Payments</h1>
          <p className="text-muted-foreground">Record and track all payment transactions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Receipt className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {paymentsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalPayments}</p>
                      <p className="text-sm text-muted-foreground">Total Payments</p>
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
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <div>
                  {paymentsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-28" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{completedPayments}</p>
                      <p className="text-sm text-muted-foreground">Completed</p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-warning/10">
                  <Calendar className="h-6 w-6 text-warning" />
                </div>
                <div>
                  {paymentsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{pendingPayments}</p>
                      <p className="text-sm text-muted-foreground">Pending</p>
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
                  <DollarSign className="h-6 w-6 text-info" />
                </div>
                <div>
                  {paymentsLoading ? (
                    <>
                      <Skeleton className="h-8 w-16 mb-2" />
                      <Skeleton className="h-4 w-28" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">KSH {(totalPaymentAmount / 1000).toFixed(0)}K</p>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-medium">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <CardTitle className="text-2xl font-bold">Payment Records</CardTitle>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search payments..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Record Payment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Record New Payment</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="loanId">Loan</Label>
                        <Select onValueChange={(value) => setValue("loanId", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select loan" />
                          </SelectTrigger>
                          <SelectContent>
                            {loans?.data?.map((loan: any) => (
                              <SelectItem key={loan._id} value={loan._id}>
                                {loan._id.slice(-8)} - {loan.borrower?.firstName} {loan.borrower?.lastName} (Outstanding Balance: KSH {loan.remainingBalance?.toLocaleString()})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="amount">Payment Amount</Label>
                          <Input type="number" step="0.01" {...register("amount", { required: true })} />
                        </div>
                        <div>
                          <Label htmlFor="paymentMethod">Payment Method</Label>
                          <Select onValueChange={(value) => setValue("paymentMethod", value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cash">Cash</SelectItem>
                              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                              <SelectItem value="check">Check</SelectItem>
                              <SelectItem value="credit_card">Credit Card</SelectItem>
                              <SelectItem value="debit_card">Debit Card</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="paymentDate">Payment Date</Label>
                        <Input type="date" {...register("paymentDate", { required: true })} />
                      </div>
                      <div>
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea {...register("notes")} placeholder="Optional notes" />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Record Payment</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Payment ID
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Borrower
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                      Method
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index} className="border-b border-border">
                        <td className="py-4 px-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                        <td className="py-4 px-4 hidden md:table-cell"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                      </tr>
                    ))
                  ) : (
                    filteredPayments.map((payment: any) => (
                      <tr key={payment._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="font-medium text-foreground">{payment._id.slice(-8)}</p>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-foreground">
                              {payment.loan?.borrower?.firstName} {payment.loan?.borrower?.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">Loan: {payment.loan?._id.slice(-8)}</p>
                            <p className="text-sm text-muted-foreground">Outstanding Balance: KSH {payment.loan?.remainingBalance?.toLocaleString()}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-semibold text-foreground">KSH {payment.amount.toLocaleString()}</p>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <Badge variant="outline">{payment.paymentMethod?.replace('_', ' ')}</Badge>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          {getStatusBadge(payment.status)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            {payment.status === 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updatePaymentStatus(payment._id, 'completed')}
                                  className="text-success hover:text-success"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updatePaymentStatus(payment._id, 'failed')}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {payment.status === 'completed' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => generateReceipt(payment._id)}
                                className="text-primary hover:text-primary"
                              >
                                <Receipt className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => generateReceipt(payment._id)}
                              className="text-primary hover:text-primary"
                              title="Generate Receipt"
                            >
                              <Receipt className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => printPaymentDetails(payment._id)}
                              className="text-blue-600 hover:text-blue-600"
                              title="Print Receipt"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Payments;
