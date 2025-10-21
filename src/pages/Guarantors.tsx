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
import { Search, UserPlus, FileText, CheckCircle2, Eye, Edit, Shield, XCircle, Printer } from "lucide-react";
import { guarantorsAPI, borrowersAPI } from "@/services/api";
import { useForm } from "react-hook-form";

const Guarantors = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedGuarantor, setSelectedGuarantor] = useState<any>(null);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const { data: guarantors, isLoading: guarantorsLoading, refetch: refetchGuarantors } = useQuery({
    queryKey: ['guarantors'],
    queryFn: guarantorsAPI.getAll,
  });

  const { data: borrowers, isLoading: borrowersLoading } = useQuery({
    queryKey: ['borrowers'],
    queryFn: borrowersAPI.getAll,
  });

  const filteredGuarantors = guarantors?.data?.filter((guarantor: any) => {
    const matchesSearch = guarantor.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guarantor.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guarantor.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || guarantor.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const onSubmit = async (data: any) => {
    try {
      await guarantorsAPI.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: {
          street: data.address,
        },
        relationship: data.relationship,
        borrower: data.borrower,
      });
      setIsAddDialogOpen(false);
      reset();
      refetchGuarantors();
    } catch (error) {
      console.error('Error creating guarantor:', error);
    }
  };

  const updateGuarantorStatus = async (guarantorId: string, status: string) => {
    try {
      await guarantorsAPI.update(guarantorId, { status });
      refetchGuarantors();
    } catch (error) {
      console.error('Error updating guarantor status:', error);
    }
  };

  const rejectGuarantor = async (guarantorId: string) => {
    try {
      await guarantorsAPI.update(guarantorId, { status: 'rejected' });
      refetchGuarantors();
    } catch (error) {
      console.error('Error rejecting guarantor:', error);
    }
  };

  const viewGuarantor = async (guarantorId: string) => {
    try {
      const response = await guarantorsAPI.getById(guarantorId);
      const guarantor = response.data;
      setSelectedGuarantor(guarantor);
      setIsViewDialogOpen(true);
    } catch (error) {
      console.error('Error fetching guarantor:', error);
    }
  };

  const editGuarantor = async (guarantorId: string) => {
    try {
      const response = await guarantorsAPI.getById(guarantorId);
      const guarantor = response.data;
      setSelectedGuarantor(guarantor);
      // Pre-fill form with guarantor data
      setValue('firstName', guarantor.firstName);
      setValue('lastName', guarantor.lastName);
      setValue('email', guarantor.email);
      setValue('phone', guarantor.phone);
      setValue('address', guarantor.address?.street);
      setValue('relationship', guarantor.relationship);
      setValue('borrower', guarantor.borrower?._id);
      setValue('idDocument', guarantor.idDocument);
      setValue('proofOfIncome', guarantor.proofOfIncome);
      setValue('addressProof', guarantor.addressProof);
      setIsEditDialogOpen(true);
    } catch (error) {
      console.error('Error fetching guarantor:', error);
    }
  };

  const onEditSubmit = async (data: any) => {
    try {
      await guarantorsAPI.update(selectedGuarantor._id, {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: {
          street: data.address,
        },
        relationship: data.relationship,
        borrower: data.borrower,
        idDocument: data.idDocument,
        proofOfIncome: data.proofOfIncome,
        addressProof: data.addressProof,
      });
      setIsEditDialogOpen(false);
      reset();
      refetchGuarantors();
    } catch (error) {
      console.error('Error updating guarantor:', error);
    }
  };

  const printGuarantorDocument = async (guarantor: any) => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const documentHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Guarantor Document - ${guarantor.firstName} ${guarantor.lastName}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .section { margin-bottom: 20px; }
              .section-title { font-weight: bold; font-size: 18px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              .field { margin-bottom: 8px; }
              .label { font-weight: bold; display: inline-block; width: 200px; }
              .value { display: inline-block; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>CODEBEST LOAN</h1>
              <h2>Guarantor Information Document</h2>
            </div>

            <div class="section">
              <div class="section-title">Guarantor Details</div>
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
                <span class="value">${guarantor.address?.street || ''}</span>
              </div>
              <div class="field">
                <span class="label">Relationship:</span>
                <span class="value">${guarantor.relationship}</span>
              </div>
              <div class="field">
                <span class="label">For Borrower:</span>
                <span class="value">${guarantor.borrower?.firstName} ${guarantor.borrower?.lastName}</span>
              </div>
            </div>

            <div class="section">
              <p style="text-align: center; margin-top: 40px; font-style: italic;">
                This document serves as official record of the guarantor information for CODEBEST LOAN.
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

  const totalGuarantors = guarantors?.data?.length || 0;
  const verifiedGuarantors = guarantors?.data?.filter((guarantor: any) => guarantor.status === 'verified').length || 0;
  const pendingGuarantors = guarantors?.data?.filter((guarantor: any) => guarantor.status === 'pending').length || 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-success text-success-foreground">Verified</Badge>;
      case 'pending':
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive text-destructive-foreground">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Guarantors</h1>
          <p className="text-muted-foreground">Manage guarantor information and document verification.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {guarantorsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalGuarantors}</p>
                      <p className="text-sm text-muted-foreground">Total Guarantors</p>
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
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  {guarantorsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-20" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{verifiedGuarantors}</p>
                      <p className="text-sm text-muted-foreground">Verified</p>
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
                  <FileText className="h-6 w-6 text-warning" />
                </div>
                <div>
                  {guarantorsLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{pendingGuarantors}</p>
                      <p className="text-sm text-muted-foreground">Pending Verification</p>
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
              <CardTitle className="text-2xl font-bold">Guarantor Records</CardTitle>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search guarantors..."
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
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <UserPlus className="h-4 w-4" />
                      Add Guarantor
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Guarantor</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">First Name</Label>
                          <Input {...register("firstName", { required: true })} />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input {...register("lastName", { required: true })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input type="email" {...register("email", { required: true })} />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input {...register("phone", { required: true })} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="address">Address</Label>
                        <Textarea {...register("address", { required: true })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="relationship">Relationship</Label>
                          <Select onValueChange={(value) => setValue("relationship", value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select relationship" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="family">Family</SelectItem>
                              <SelectItem value="friend">Friend</SelectItem>
                              <SelectItem value="colleague">Colleague</SelectItem>
                              <SelectItem value="business_partner">Business Partner</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="borrower">For Borrower</Label>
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
                      </div>
                      <div className="space-y-2">
                        <Label>Documents (Optional)</Label>
                        <div className="grid grid-cols-1 gap-2">
                          <Input {...register("idDocument")} placeholder="ID Document URL" />
                          <Input {...register("proofOfIncome")} placeholder="Proof of Income URL" />
                          <Input {...register("addressProof")} placeholder="Address Proof URL" />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Add Guarantor</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
                {/* View Guarantor Dialog */}
                <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Guarantor Details</DialogTitle>
                    </DialogHeader>
                    {selectedGuarantor && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Name</Label>
                            <p className="font-medium">{selectedGuarantor.firstName} {selectedGuarantor.lastName}</p>
                          </div>
                          <div>
                            <Label>Status</Label>
                            <div>{getStatusBadge(selectedGuarantor.status)}</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Email</Label>
                            <p className="font-medium">{selectedGuarantor.email}</p>
                          </div>
                          <div>
                            <Label>Phone</Label>
                            <p className="font-medium">{selectedGuarantor.phone}</p>
                          </div>
                        </div>
                        <div>
                          <Label>Address</Label>
                          <p className="font-medium">{selectedGuarantor.address?.street}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Relationship</Label>
                            <p className="font-medium">{selectedGuarantor.relationship}</p>
                          </div>
                          <div>
                            <Label>For Borrower</Label>
                            <p className="font-medium">{selectedGuarantor.borrower?.firstName} {selectedGuarantor.borrower?.lastName}</p>
                          </div>
                        </div>
                        {selectedGuarantor.idDocument && (
                          <div>
                            <Label>ID Document</Label>
                            <p className="font-medium text-blue-600">{selectedGuarantor.idDocument}</p>
                          </div>
                        )}
                        {selectedGuarantor.proofOfIncome && (
                          <div>
                            <Label>Proof of Income</Label>
                            <p className="font-medium text-blue-600">{selectedGuarantor.proofOfIncome}</p>
                          </div>
                        )}
                        {selectedGuarantor.addressProof && (
                          <div>
                            <Label>Address Proof</Label>
                            <p className="font-medium text-blue-600">{selectedGuarantor.addressProof}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                {/* Edit Guarantor Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Guarantor</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-firstName">First Name</Label>
                          <Input {...register("firstName", { required: true })} defaultValue={selectedGuarantor?.firstName} />
                        </div>
                        <div>
                          <Label htmlFor="edit-lastName">Last Name</Label>
                          <Input {...register("lastName", { required: true })} defaultValue={selectedGuarantor?.lastName} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-email">Email</Label>
                          <Input type="email" {...register("email", { required: true })} defaultValue={selectedGuarantor?.email} />
                        </div>
                        <div>
                          <Label htmlFor="edit-phone">Phone</Label>
                          <Input {...register("phone", { required: true })} defaultValue={selectedGuarantor?.phone} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="edit-address">Address</Label>
                        <Textarea {...register("address", { required: true })} defaultValue={selectedGuarantor?.address?.street} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-relationship">Relationship</Label>
                          <Select onValueChange={(value) => setValue("relationship", value)} defaultValue={selectedGuarantor?.relationship}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select relationship" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="family">Family</SelectItem>
                              <SelectItem value="friend">Friend</SelectItem>
                              <SelectItem value="colleague">Colleague</SelectItem>
                              <SelectItem value="business_partner">Business Partner</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="edit-borrower">For Borrower</Label>
                          <Select onValueChange={(value) => setValue("borrower", value)} defaultValue={selectedGuarantor?.borrower?._id}>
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
                      </div>
                      <div className="space-y-2">
                        <Label>Documents (Optional)</Label>
                        <div className="grid grid-cols-1 gap-2">
                          <Input {...register("idDocument")} placeholder="ID Document URL" defaultValue={selectedGuarantor?.idDocument} />
                          <Input {...register("proofOfIncome")} placeholder="Proof of Income URL" defaultValue={selectedGuarantor?.proofOfIncome} />
                          <Input {...register("addressProof")} placeholder="Address Proof URL" defaultValue={selectedGuarantor?.addressProof} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Update Guarantor</Button>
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
                      Name
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      For Borrower
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden lg:table-cell">
                      Relationship
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                      Contact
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
                  {guarantorsLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index} className="border-b border-border">
                        <td className="py-4 px-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="py-4 px-4 hidden lg:table-cell"><Skeleton className="h-4 w-20" /></td>
                        <td className="py-4 px-4 hidden md:table-cell"><Skeleton className="h-4 w-24" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                      </tr>
                    ))
                  ) : (
                    filteredGuarantors.map((guarantor: any) => (
                      <tr key={guarantor._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-foreground">
                              {guarantor.firstName} {guarantor.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground md:hidden">{guarantor.email}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">
                            {guarantor.borrower?.firstName} {guarantor.borrower?.lastName}
                          </p>
                        </td>
                        <td className="py-4 px-4 hidden lg:table-cell">
                          <Badge variant="secondary">{guarantor.relationship}</Badge>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <div>
                            <p className="text-sm text-foreground">{guarantor.email}</p>
                            <p className="text-xs text-muted-foreground">{guarantor.phone}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {getStatusBadge(guarantor.status)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => viewGuarantor(guarantor._id)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => editGuarantor(guarantor._id)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => printGuarantorDocument(guarantor)}>
                              <Printer className="h-4 w-4" />
                            </Button>
                            {guarantor.status === 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateGuarantorStatus(guarantor._id, 'verified')}
                                  className="text-success hover:text-success"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => rejectGuarantor(guarantor._id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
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

export default Guarantors;
