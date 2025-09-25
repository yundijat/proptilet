import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import Spinner from "@/components/ui/spinner";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Payments() {
  const payments = useQuery(api.payments.list, {});
  const overduePayments = useQuery(api.payments.getOverduePayments, {});
  const revenueSummary = useQuery(api.payments.getRevenueSummary, {});
  const properties = useQuery(api.properties.list, { includeArchived: false });
  
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [showPaymentModal, setShowPaymentModal] = useState<any>(null);
  const [paymentNotes, setPaymentNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const markAsPaid = useMutation(api.payments.markAsPaid);

  if (payments === undefined || overduePayments === undefined || revenueSummary === undefined || properties === undefined) {
    return (
      <Spinner />
    );
  }

  const handleMarkAsPaid = async (paymentId: string, notes?: string) => {
    setIsSubmitting(true);
    try {
      await markAsPaid({ 
        id: paymentId as any,
        notes: notes || undefined
      });
      toast.success("Payment marked as paid");
      setShowPaymentModal(null);
      setPaymentNotes("");
    } catch (error) {
      toast.error("Failed to mark payment as paid");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const statusMatch = statusFilter === "all" || payment.status === statusFilter;
    const propertyMatch = propertyFilter === "all" || payment.propertyId === propertyFilter;
    return statusMatch && propertyMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Year Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${revenueSummary.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {revenueSummary.totalPayments} payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${revenueSummary.outstandingBalance.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overduePayments.length}</div>
            {overduePayments.length > 0 && (
              <p className="text-sm text-red-600">
                ${overduePayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()} total
              </p>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Overdue Payments Alert */}
      {overduePayments.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                {overduePayments.length} overdue payment{overduePayments.length > 1 ? 's' : ''}
              </h3>
              <div className="mt-2 text-sm text-red-700">
                Total overdue amount: ${overduePayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { id: "all", label: "All Status" },
            { id: "pending", label: "Pending" },
            { id: "paid", label: "Paid" },
            { id: "overdue", label: "Overdue" },
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => { void setStatusFilter(filter.id) }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                statusFilter === filter.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <select
          value={propertyFilter}
          onChange={(e) => { void setPropertyFilter(e.target.value) }}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Properties</option>
          {properties.map((property) => (
            <option key={property._id} value={property._id}>
              {property.name}
            </option>
          ))}
        </select>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="text-center py-12">
          {/* <div className="text-6xl mb-4">💰</div> */}
          <CreditCard className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No payments found</h3>
          <p className="mb-4">
            {statusFilter === "all" && propertyFilter === "all"
              ? "Payments will appear here once leases are created"
              : "No payments match the selected filters"
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium">
              Payment History ({filteredPayments.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredPayments.map((payment) => (
              <div key={payment._id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="text-lg font-medium">
                        {payment.tenant?.firstName} {payment.tenant?.lastName}
                      </h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {payment.paymentType.charAt(0).toUpperCase() + payment.paymentType.slice(1)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-3">
                      <div>
                        <span>Property:</span>
                        <div className="font-medium">{payment.property?.name}</div>
                      </div>
                      <div>
                        <span>Amount:</span>
                        <div className="font-medium text-lg">${payment.amount.toLocaleString()}</div>
                      </div>
                      <div>
                        <span>Due Date:</span>
                        <div className="font-medium">{new Date(payment.dueDate).toLocaleDateString()}</div>
                      </div>
                      {payment.paidDate && (
                        <div>
                          <span>Paid Date:</span>
                          <div className="font-medium">{new Date(payment.paidDate).toLocaleDateString()}</div>
                        </div>
                      )}
                    </div>

                    {payment.notes && (
                      <div className="text-sm bg-gray-50 p-2 rounded">
                        <span className="font-medium">Notes:</span> {payment.notes}
                      </div>
                    )}

                    {/* Days overdue indicator */}
                    {payment.status === "overdue" && (
                      <div className="text-sm text-red-600 font-medium">
                        {(() => {
                          const today = new Date();
                          const dueDate = new Date(payment.dueDate);
                          const daysOverdue = Math.ceil((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
                          return `${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue`;
                        })()}
                      </div>
                    )}
                  </div>
                  
                  {payment.status !== "paid" && (
                    <Button
                      onClick={() => { void setShowPaymentModal(payment) }}
                      className="ml-4 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Mark as Paid
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mark as Paid Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Mark Payment as Paid</h3>
              <button
                onClick={() => {
                  void setShowPaymentModal(null);
                  setPaymentNotes("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm">
                  <div className="font-medium">
                    {showPaymentModal.tenant?.firstName} {showPaymentModal.tenant?.lastName}
                  </div>
                  <div className="text-gray-600">{showPaymentModal.property?.name}</div>
                  <div className="text-lg font-bold text-green-600">
                    ${showPaymentModal.amount.toLocaleString()}
                  </div>
                  <div className="text-gray-600">
                    Due: {new Date(showPaymentModal.dueDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={paymentNotes}
                  onChange={(e) => { void setPaymentNotes(e.target.value) }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Payment method, reference number, etc..."
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    void setShowPaymentModal(null);
                    setPaymentNotes("");
                  }}
                  className=" w-full"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  onClick={() => { void handleMarkAsPaid(showPaymentModal._id, paymentNotes) }}
                  className=" w-full flex-1 px-4 py-2 bg-green-600 hover:bg-green-700"
                  disabled={isSubmitting}
                >
                  Mark as Paid
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
