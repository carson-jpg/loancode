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
import { Search, Plus, CreditCard, DollarSign, Calendar, Edit, Eye, CheckCircle, XCircle, Printer } from "lucide-react";
import { loansAPI, borrowersAPI } from "@/services/api";
import { useForm } from "react-hook-form";

const Loans = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

  const { data: loans, isLoading: loansLoading, refetch: refetchLoans } = useQuery({
    queryKey: ['loans'],
    queryFn: loansAPI.getAll,
  });

  const { data: borrowers, isLoading: borrowersLoading } = useQuery({
    queryKey: ['borrowers'],
    queryFn: borrowersAPI.getAll,
  });

  const filteredLoans = loans?.data?.filter((loan: any) => {
    const matchesSearch = loan.borrower?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         loan.borrower?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         loan._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || loan.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const onSubmit = async (data: any) => {
    try {
      console.log('Submitting loan data:', data);
      const response = await loansAPI.create({
        borrower: data.borrower,
        amount: parseFloat(data.amount),
        interestRate: parseFloat(data.interestRate),
        term: parseInt(data.term),
        startDate: new Date().toISOString(), // Today's date as ISO string
        purpose: data.purpose,
        guarantors: data.guarantors ? data.guarantors.split(',').map((id: string) => id.trim()) : [],
      });
      console.log('Loan creation response:', response);
      setIsAddDialogOpen(false);
      reset();
      refetchLoans();
    } catch (error) {
      console.error('Error creating loan:', error);
    }
  };

  const updateLoanStatus = async (loanId: string, status: string) => {
    try {
      await loansAPI.update(loanId, { status });
      refetchLoans();
    } catch (error) {
      console.error('Error updating loan status:', error);
    }
  };

  const viewLoan = async (loanId: string) => {
    try {
      const response = await loansAPI.getById(loanId);
      const loan = response.data;
      setSelectedLoan(loan);
      setIsViewDialogOpen(true);
    } catch (error) {
      console.error('Error fetching loan:', error);
    }
  };

  const editLoan = async (loanId: string) => {
    try {
      const response = await loansAPI.getById(loanId);
      const loan = response.data;
      setSelectedLoan(loan);
      // Pre-fill form with loan data
      setValue('borrower', loan.borrower._id);
      setValue('amount', loan.amount);
      setValue('interestRate', loan.interestRate);
      setValue('term', loan.term);
      setValue('purpose', loan.purpose);
      setValue('guarantors', loan.guarantors?.map((g: any) => g._id).join(',') || '');
      setIsEditDialogOpen(true);
    } catch (error) {
      console.error('Error fetching loan:', error);
    }
  };

  const onEditSubmit = async (data: any) => {
    try {
      await loansAPI.update(selectedLoan._id, {
        borrower: data.borrower,
        amount: parseFloat(data.amount),
        interestRate: parseFloat(data.interestRate),
        term: parseInt(data.term),
        purpose: data.purpose,
        guarantors: data.guarantors ? data.guarantors.split(',').map((id: string) => id.trim()) : [],
      });
      setIsEditDialogOpen(false);
      reset();
      refetchLoans();
    } catch (error) {
      console.error('Error updating loan:', error);
    }
  };

  const printLoanDocument = async (loan: any) => {
    try {
      // Fetch full loan data with complete guarantor details
      const response = await loansAPI.getById(loan._id);
      const fullLoan = response.data;

      console.log('Full loan data:', fullLoan);
      console.log('Guarantors:', fullLoan.guarantors);

      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const totalAmountToReturn = (fullLoan.monthlyPayment * fullLoan.term);
      const totalInterest = totalAmountToReturn - fullLoan.amount;

    const documentHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Loan Document - ${loan._id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; font-size: 18px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            .field { margin-bottom: 8px; }
            .label { font-weight: bold; display: inline-block; width: 200px; }
            .value { display: inline-block; }
            .guarantor-section { margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>CODEBEST LOAN</h1>
            <h2>Loan Agreement Document</h2>
          </div>

          <div class="section">
            <div class="section-title">Loan Details</div>
            <div class="field">
              <span class="label">Loan ID:</span>
              <span class="value">${fullLoan._id}</span>
            </div>
            <div class="field">
              <span class="label">Status:</span>
              <span class="value">${fullLoan.status.toUpperCase()}</span>
            </div>
            <div class="field">
              <span class="label">Borrower:</span>
              <span class="value">${fullLoan.borrower?.firstName} ${fullLoan.borrower?.lastName}</span>
            </div>
            <div class="field">
              <span class="label">Amount:</span>
              <span class="value">KSH ${fullLoan.amount.toLocaleString()}</span>
            </div>
            <div class="field">
              <span class="label">Interest Rate:</span>
              <span class="value">${fullLoan.interestRate}%</span>
            </div>
            <div class="field">
              <span class="label">Term:</span>
              <span class="value">${fullLoan.term} months</span>
            </div>
            <div class="field">
              <span class="label">Start Date:</span>
              <span class="value">${new Date(fullLoan.startDate).toLocaleDateString()}</span>
            </div>
            <div class="field">
              <span class="label">End Date:</span>
              <span class="value">${new Date(fullLoan.endDate).toLocaleDateString()}</span>
            </div>
            <div class="field">
              <span class="label">Monthly Payment:</span>
              <span class="value">KSH ${fullLoan.monthlyPayment.toLocaleString()}</span>
            </div>
            <div class="field">
              <span class="label">Total Amount to Return:</span>
              <span class="value">KSH ${totalAmountToReturn.toLocaleString()}</span>
            </div>
            <div class="field">
              <span class="label">Total Interest:</span>
              <span class="value">KSH ${totalInterest.toLocaleString()}</span>
            </div>
            <div class="field">
              <span class="label">Outstanding Balance (Total with Interest):</span>
              <span class="value">KSH ${(totalAmountToReturn - (fullLoan.amount - fullLoan.remainingBalance)).toLocaleString()}</span>
            </div>
            <div class="field">
              <span class="label">Purpose:</span>
              <span class="value">${fullLoan.purpose}</span>
            </div>
          </div>

          ${fullLoan.guarantors && fullLoan.guarantors.length > 0 ? `
            <div class="section guarantor-section">
              <div class="section-title">Guarantor Details</div>
              ${fullLoan.guarantors.map((guarantor: any) => `
                <div class="field">
                  <span class="label">Name:</span>
                  <span class="value">${guarantor.firstName} ${guarantor.lastName}</span>
                </div>
                <div class="field">
                  <span class="label">Status:</span>
                  <span class="value">${guarantor.status.toUpperCase()}</span>
                </div>
                <div class="field">
                  <span class="label">Email:</span>
                  <span class="value">${guarantor.email}</span>
                </div>
                <div class="field">
                  <span class="label">Phone:</span>
                  <span class="value">${guarantor.phone}</span>
                </div>
                <div class="field">
                  <span class="label">Address:</span>
                  <span class="value">${guarantor.address?.street || ''}, ${guarantor.address?.city || ''}, ${guarantor.address?.state || ''} ${guarantor.address?.zipCode || ''}</span>
                </div>
                <div class="field">
                  <span class="label">Relationship:</span>
                  <span class="value">${guarantor.relationship}</span>
                </div>
                <div class="field">
                  <span class="label">For Borrower:</span>
                  <span class="value">${fullLoan.borrower?.firstName} ${fullLoan.borrower?.lastName}</span>
                </div>
                <hr style="margin: 15px 0; border: none; border-top: 1px solid #eee;">
              `).join('')}
            </div>
          ` : ''}

          <div class="section">
            <p style="text-align: center; margin-top: 40px; font-style: italic;">
              This document serves as official record of the loan agreement between CODEBEST LOAN and the borrower.
            </p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(documentHTML);
    printWindow.document.close();
    printWindow.print();
    } catch (error) {
      console.error('Error generating print document:', error);
    }
  };

  const totalLoans = loans?.data?.length || 0;
  const activeLoans = loans?.data?.filter((loan: any) => loan.status === 'active').length || 0;
  const pendingLoans = loans?.data?.filter((loan: any) => loan.status === 'pending').length || 0;
  const totalLoanAmount = loans?.data?.reduce((sum: number, loan: any) => sum + loan.amount, 0) || 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-success text-success-foreground">Active</Badge>;
      case 'pending':
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-info text-info-foreground">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive text-destructive-foreground">Rejected</Badge>;
      case 'completed':
        return <Badge className="bg-muted text-muted-foreground">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Loans</h1>
          <p className="text-muted-foreground">Manage loan applications, approvals, and tracking.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <CreditCard className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {loansLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-20" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalLoans}</p>
                      <p className="text-sm text-muted-foreground">Total Loans</p>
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
                  {loansLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{activeLoans}</p>
                      <p className="text-sm text-muted-foreground">Active Loans</p>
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
                  {loansLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{pendingLoans}</p>
                      <p className="text-sm text-muted-foreground">Pending Approval</p>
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
                  {loansLoading ? (
                    <>
                      <Skeleton className="h-8 w-16 mb-2" />
                      <Skeleton className="h-4 w-28" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">KSH {(totalLoanAmount / 1000).toFixed(0)}K</p>
                      <p className="text-sm text-muted-foreground">Total Principal Amount</p>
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
              <CardTitle className="text-2xl font-bold">Loan Records</CardTitle>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search loans..."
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
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <Plus className="h-4 w-4" />
                      New Loan
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Create New Loan Application</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="borrower">Borrower</Label>
                        <Select onValueChange={(value) => setValue("borrower", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select borrower" />
                          </SelectTrigger>
                          <SelectContent>
                            {borrowers?.data?.map((borrower: any) => (
                              <SelectItem key={borrower._id} value={borrower._id}>
                                {borrower.firstName} {borrower.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="amount">Loan Amount</Label>
                          <Input type="number" {...register("amount", { required: true })} />
                        </div>
                        <div>
                          <Label htmlFor="interestRate">Interest Rate (%)</Label>
                          <Input type="number" step="0.01" {...register("interestRate", { required: true })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="term">Term (months)</Label>
                          <Input type="number" {...register("term", { required: true })} />
                        </div>
                        <div>
                          <Label htmlFor="purpose">Purpose</Label>
                          <Input {...register("purpose", { required: true })} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="guarantors">Guarantor IDs (comma-separated)</Label>
                        <Input {...register("guarantors")} placeholder="Optional" />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Create Loan</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
                {/* View Loan Dialog */}
                <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Loan Details</DialogTitle>
                    </DialogHeader>
                    {selectedLoan && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Loan ID</Label>
                            <p className="font-medium">{selectedLoan._id}</p>
                          </div>
                          <div>
                            <Label>Status</Label>
                            <div>{getStatusBadge(selectedLoan.status)}</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Borrower</Label>
                            <p className="font-medium">{selectedLoan.borrower?.firstName} {selectedLoan.borrower?.lastName}</p>
                          </div>
                          <div>
                            <Label>Amount</Label>
                            <p className="font-medium">KSH {selectedLoan.amount?.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">Total with Interest: KSH {(selectedLoan.monthlyPayment * selectedLoan.term)?.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Interest Rate</Label>
                            <p className="font-medium">{selectedLoan.interestRate}%</p>
                          </div>
                          <div>
                            <Label>Term</Label>
                            <p className="font-medium">{selectedLoan.term} months</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Start Date</Label>
                            <p className="font-medium">{new Date(selectedLoan.startDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <Label>End Date</Label>
                            <p className="font-medium">{new Date(selectedLoan.endDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Monthly Payment</Label>
                            <p className="font-medium">KSH {selectedLoan.monthlyPayment?.toLocaleString()}</p>
                          </div>
                          <div>
                            <Label>Total Amount to Return</Label>
                            <p className="font-medium text-success">KSH {(selectedLoan.monthlyPayment * selectedLoan.term)?.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Total Interest</Label>
                            <p className="font-medium text-warning">KSH {((selectedLoan.monthlyPayment * selectedLoan.term) - selectedLoan.amount)?.toLocaleString()}</p>
                          </div>
                          <div>
                            <Label>Outstanding Balance (Total with Interest)</Label>
                            <p className="font-medium">KSH {selectedLoan.remainingBalance?.toLocaleString()}</p>
                          </div>
                        </div>
                        <div>
                          <Label>Purpose</Label>
                          <p className="font-medium">{selectedLoan.purpose}</p>
                        </div>
                        {selectedLoan.guarantors && selectedLoan.guarantors.length > 0 && (
                          <div>
                            <Label>Guarantors</Label>
                            <div className="space-y-1">
                              {selectedLoan.guarantors.map((guarantor: any) => (
                                <p key={guarantor._id} className="font-medium">{guarantor.firstName} {guarantor.lastName}</p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                {/* Edit Loan Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Loan</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="edit-borrower">Borrower</Label>
                        <Select onValueChange={(value) => setValue("borrower", value)} defaultValue={selectedLoan?.borrower?._id}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select borrower" />
                          </SelectTrigger>
                          <SelectContent>
                            {borrowers?.data?.map((borrower: any) => (
                              <SelectItem key={borrower._id} value={borrower._id}>
                                {borrower.firstName} {borrower.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-amount">Loan Amount</Label>
                          <Input type="number" {...register("amount", { required: true })} defaultValue={selectedLoan?.amount} />
                        </div>
                        <div>
                          <Label htmlFor="edit-interestRate">Interest Rate (%)</Label>
                          <Input type="number" step="0.01" {...register("interestRate", { required: true })} defaultValue={selectedLoan?.interestRate} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-term">Term (months)</Label>
                          <Input type="number" {...register("term", { required: true })} defaultValue={selectedLoan?.term} />
                        </div>
                        <div>
                          <Label htmlFor="edit-purpose">Purpose</Label>
                          <Input {...register("purpose", { required: true })} defaultValue={selectedLoan?.purpose} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="edit-guarantors">Guarantor IDs (comma-separated)</Label>
                        <Input {...register("guarantors")} placeholder="Optional" defaultValue={selectedLoan?.guarantors?.map((g: any) => g._id).join(',') || ''} />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Update Loan</Button>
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
                      Loan ID
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Borrower
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                      Term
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
                  {loansLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index} className="border-b border-border">
                        <td className="py-4 px-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                        <td className="py-4 px-4 hidden md:table-cell"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                      </tr>
                    ))
                  ) : (
                    filteredLoans.map((loan: any) => (
                      <tr key={loan._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="font-medium text-foreground">{loan._id.slice(-8)}</p>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-foreground">
                              {loan.borrower?.firstName} {loan.borrower?.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">{loan.purpose}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-semibold text-foreground">KSH {loan.amount.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{loan.interestRate}% APR</p>
                          <p className="text-xs text-muted-foreground">Total: KSH {(loan.monthlyPayment * loan.term).toLocaleString()}</p>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <p className="text-sm text-foreground">{loan.term} months</p>
                        </td>
                        <td className="py-4 px-4">
                          {getStatusBadge(loan.status)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => viewLoan(loan._id)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => editLoan(loan._id)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => printLoanDocument(loan)}>
                              <Printer className="h-4 w-4" />
                            </Button>
                            {loan.status === 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateLoanStatus(loan._id, 'approved')}
                                  className="text-success hover:text-success"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateLoanStatus(loan._id, 'rejected')}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {loan.status === 'approved' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => updateLoanStatus(loan._id, 'active')}
                                className="text-blue-600 hover:text-blue-600"
                              >
                                Activate
                              </Button>
                            )}
                            {loan.status === 'active' && loan.remainingBalance <= 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => updateLoanStatus(loan._id, 'completed')}
                                className="text-green-600 hover:text-green-600"
                              >
                                Complete
                              </Button>
                            )}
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

export default Loans;
