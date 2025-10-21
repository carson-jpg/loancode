import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, User, Phone, Mail, Edit, Eye } from "lucide-react";
import { borrowersAPI } from "@/services/api";
import { useForm } from "react-hook-form";

const Borrowers = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedBorrower, setSelectedBorrower] = useState<any>(null);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const { data: borrowers, isLoading, refetch } = useQuery({
    queryKey: ['borrowers'],
    queryFn: borrowersAPI.getAll,
  });

  const filteredBorrowers = borrowers?.data?.filter((borrower: any) =>
    borrower.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrower.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrower.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const onSubmit = async (data: any) => {
    try {
      await borrowersAPI.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
        },
        employment: {
          employer: data.employer,
          position: data.position,
          monthlyIncome: parseFloat(data.monthlyIncome),
        },
        creditScore: parseInt(data.creditScore),
      });
      setIsAddDialogOpen(false);
      reset();
      refetch();
    } catch (error) {
      console.error('Error creating borrower:', error);
    }
  };

  const viewBorrower = async (borrowerId: string) => {
    try {
      const response = await borrowersAPI.getById(borrowerId);
      const borrower = response.data;
      setSelectedBorrower(borrower);
      setIsViewDialogOpen(true);
    } catch (error) {
      console.error('Error fetching borrower:', error);
    }
  };

  const editBorrower = async (borrowerId: string) => {
    try {
      const response = await borrowersAPI.getById(borrowerId);
      const borrower = response.data;
      setSelectedBorrower(borrower);
      // Pre-fill form with borrower data
      setValue('firstName', borrower.firstName);
      setValue('lastName', borrower.lastName);
      setValue('email', borrower.email);
      setValue('phone', borrower.phone);
      setValue('street', borrower.address?.street);
      setValue('city', borrower.address?.city);
      setValue('state', borrower.address?.state);
      setValue('zipCode', borrower.address?.zipCode);
      setValue('employer', borrower.employment?.employer);
      setValue('position', borrower.employment?.position);
      setValue('monthlyIncome', borrower.employment?.monthlyIncome);
      setValue('creditScore', borrower.creditScore);
      setIsEditDialogOpen(true);
    } catch (error) {
      console.error('Error fetching borrower:', error);
    }
  };

  const onEditSubmit = async (data: any) => {
    try {
      await borrowersAPI.update(selectedBorrower._id, {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
        },
        employment: {
          employer: data.employer,
          position: data.position,
          monthlyIncome: parseFloat(data.monthlyIncome),
        },
        creditScore: parseInt(data.creditScore),
      });
      setIsEditDialogOpen(false);
      reset();
      refetch();
    } catch (error) {
      console.error('Error updating borrower:', error);
    }
  };

  const totalBorrowers = borrowers?.data?.length || 0;
  const activeBorrowers = borrowers?.data?.length || 0; // Assuming all are active for now
  const totalOutstanding = borrowers?.data?.reduce((sum: number, borrower: any) => {
    // This would need to be calculated from loans, simplified for now
    return sum + 0;
  }, 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Borrowers</h1>
          <p className="text-muted-foreground">Manage borrower information and profiles.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {isLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{totalBorrowers}</p>
                      <p className="text-sm text-muted-foreground">Total Borrowers</p>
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
                  <User className="h-6 w-6 text-success" />
                </div>
                <div>
                  {isLoading ? (
                    <>
                      <Skeleton className="h-8 w-12 mb-2" />
                      <Skeleton className="h-4 w-28" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">{activeBorrowers}</p>
                      <p className="text-sm text-muted-foreground">Active Borrowers</p>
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
                  <User className="h-6 w-6 text-info" />
                </div>
                <div>
                  {isLoading ? (
                    <>
                      <Skeleton className="h-8 w-16 mb-2" />
                      <Skeleton className="h-4 w-28" />
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">KSH {totalOutstanding.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">Total Outstanding</p>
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
              <CardTitle className="text-2xl font-bold">Borrower Records</CardTitle>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search borrowers..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Borrower
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Borrower</DialogTitle>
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
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input type="email" {...register("email", { required: true })} />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input {...register("phone", { required: true })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="street">Street Address</Label>
                          <Input {...register("street")} />
                        </div>
                        <div>
                          <Label htmlFor="city">City</Label>
                          <Input {...register("city")} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="state">State</Label>
                          <Input {...register("state")} />
                        </div>
                        <div>
                          <Label htmlFor="zipCode">ZIP Code</Label>
                          <Input {...register("zipCode")} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="employer">Employer</Label>
                          <Input {...register("employer")} />
                        </div>
                        <div>
                          <Label htmlFor="position">Position</Label>
                          <Input {...register("position")} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="monthlyIncome">Monthly Income</Label>
                          <Input type="number" {...register("monthlyIncome")} />
                        </div>
                        <div>
                          <Label htmlFor="creditScore">Credit Score</Label>
                          <Input type="number" {...register("creditScore")} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Create Borrower</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
                {/* View Borrower Dialog */}
                <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Borrower Details</DialogTitle>
                    </DialogHeader>
                    {selectedBorrower && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Name</Label>
                            <p className="font-medium">{selectedBorrower.firstName} {selectedBorrower.lastName}</p>
                          </div>
                          <div>
                            <Label>Credit Score</Label>
                            <p className="font-medium">{selectedBorrower.creditScore || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Email</Label>
                            <p className="font-medium">{selectedBorrower.email}</p>
                          </div>
                          <div>
                            <Label>Phone</Label>
                            <p className="font-medium">{selectedBorrower.phone}</p>
                          </div>
                        </div>
                        <div>
                          <Label>Address</Label>
                          <div className="space-y-1">
                            <p className="font-medium">{selectedBorrower.address?.street}</p>
                            <p className="font-medium">{selectedBorrower.address?.city}, {selectedBorrower.address?.state} {selectedBorrower.address?.zipCode}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Employer</Label>
                            <p className="font-medium">{selectedBorrower.employment?.employer || 'N/A'}</p>
                          </div>
                          <div>
                            <Label>Position</Label>
                            <p className="font-medium">{selectedBorrower.employment?.position || 'N/A'}</p>
                          </div>
                        </div>
                        <div>
                          <Label>Monthly Income</Label>
                          <p className="font-medium">KSH {selectedBorrower.employment?.monthlyIncome?.toLocaleString() || 'N/A'}</p>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                {/* Edit Borrower Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Edit Borrower</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-firstName">First Name</Label>
                          <Input {...register("firstName", { required: true })} defaultValue={selectedBorrower?.firstName} />
                        </div>
                        <div>
                          <Label htmlFor="edit-lastName">Last Name</Label>
                          <Input {...register("lastName", { required: true })} defaultValue={selectedBorrower?.lastName} />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="edit-email">Email</Label>
                        <Input type="email" {...register("email", { required: true })} defaultValue={selectedBorrower?.email} />
                      </div>
                      <div>
                        <Label htmlFor="edit-phone">Phone</Label>
                        <Input {...register("phone", { required: true })} defaultValue={selectedBorrower?.phone} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-street">Street Address</Label>
                          <Input {...register("street")} defaultValue={selectedBorrower?.address?.street} />
                        </div>
                        <div>
                          <Label htmlFor="edit-city">City</Label>
                          <Input {...register("city")} defaultValue={selectedBorrower?.address?.city} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-state">State</Label>
                          <Input {...register("state")} defaultValue={selectedBorrower?.address?.state} />
                        </div>
                        <div>
                          <Label htmlFor="edit-zipCode">ZIP Code</Label>
                          <Input {...register("zipCode")} defaultValue={selectedBorrower?.address?.zipCode} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-employer">Employer</Label>
                          <Input {...register("employer")} defaultValue={selectedBorrower?.employment?.employer} />
                        </div>
                        <div>
                          <Label htmlFor="edit-position">Position</Label>
                          <Input {...register("position")} defaultValue={selectedBorrower?.employment?.position} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="edit-monthlyIncome">Monthly Income</Label>
                          <Input type="number" {...register("monthlyIncome")} defaultValue={selectedBorrower?.employment?.monthlyIncome} />
                        </div>
                        <div>
                          <Label htmlFor="edit-creditScore">Credit Score</Label>
                          <Input type="number" {...register("creditScore")} defaultValue={selectedBorrower?.creditScore} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Update Borrower</Button>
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
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden md:table-cell">
                      Contact
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground hidden lg:table-cell">
                      Credit Score
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Employment
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index} className="border-b border-border">
                        <td className="py-4 px-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="py-4 px-4 hidden md:table-cell"><Skeleton className="h-4 w-40" /></td>
                        <td className="py-4 px-4 hidden lg:table-cell"><Skeleton className="h-4 w-16" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="py-4 px-4"><Skeleton className="h-4 w-20" /></td>
                      </tr>
                    ))
                  ) : (
                    filteredBorrowers.map((borrower: any) => (
                      <tr key={borrower._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-medium text-foreground">{borrower.firstName} {borrower.lastName}</p>
                            <p className="text-sm text-muted-foreground md:hidden">{borrower.email}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4 hidden md:table-cell">
                          <div>
                            <p className="text-sm text-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {borrower.email}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {borrower.phone}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 hidden lg:table-cell">
                          <Badge variant="secondary">{borrower.creditScore || 'N/A'}</Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div>
                            <p className="text-sm font-medium">{borrower.employment?.employer || 'N/A'}</p>
                            <p className="text-xs text-muted-foreground">{borrower.employment?.position || ''}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => viewBorrower(borrower._id)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => editBorrower(borrower._id)}>
                              <Edit className="h-4 w-4" />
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

export default Borrowers;
