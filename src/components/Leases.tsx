import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { LeaseForm } from "./LeaseForm";
import Spinner from "./ui/spinner";
import { Button } from "./ui/button";
import { Plus, X } from "lucide-react";

export function Leases() {
  const leases = useQuery(api.leases.list, {});
  const expiringLeases = useQuery(api.leases.getExpiringLeases, { daysAhead: 30 });
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const terminateLease = useMutation(api.leases.terminate);

  if (leases === undefined || expiringLeases === undefined) {
    return (
      <Spinner />
    );
  }

  const handleTerminate = async (leaseId: string) => {
    if (!confirm("Are you sure you want to terminate this lease? This will mark the unit as vacant.")) {
      return;
    }

    try {
      await terminateLease({ id: leaseId as any });
      toast.success("Lease terminated successfully");
    } catch (error) {
      toast.error("Failed to terminate lease");
    }
  };

  const filteredLeases = statusFilter === "all" 
    ? leases 
    : leases.filter(lease => lease.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center">
        <Button
          variant="outline"
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Lease
        </Button>
      </div>

      {showForm && (
        <LeaseForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            toast.success("Lease created successfully");
          }}
        />
      )}

      {/* Expiring Leases Alert */}
      {expiringLeases.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-yellow-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                {expiringLeases.length} lease{expiringLeases.length > 1 ? 's' : ''} expiring in the next 30 days
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                {expiringLeases.map((lease) => (
                  <div key={lease._id} className="mb-1">
                    {lease.tenant?.firstName} {lease.tenant?.lastName} - {lease.property?.name} Unit {lease.unit?.unitNumber} (expires {new Date(lease.endDate).toLocaleDateString()})
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { id: "all", label: "All Leases" },
          { id: "active", label: "Active" },
          { id: "expired", label: "Expired" },
          { id: "terminated", label: "Terminated" },
        ].map((filter) => (
          <button
            key={filter.id}
            onClick={() => setStatusFilter(filter.id)}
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

      {filteredLeases.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No leases found</h3>
          <p className="text-gray-500 mb-4">
            {statusFilter === "all" 
              ? "Create your first lease to get started"
              : `No ${statusFilter} leases found`
            }
          </p>
          {statusFilter === "all" && (
            <Button
              variant="outline"
              onClick={() => setShowForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Lease
            </Button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {statusFilter === "all" ? "All Leases" : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Leases`}
            </h3>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredLeases.map((lease) => (
              <div key={lease._id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="text-lg font-medium text-gray-900">
                        {lease.tenant?.firstName} {lease.tenant?.lastName}
                      </h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        lease.status === "active" 
                          ? "bg-green-100 text-green-800"
                          : lease.status === "expired"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {lease.status.charAt(0).toUpperCase() + lease.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-gray-600">Property:</span>
                        <div className="font-medium">{lease.property?.name}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Unit:</span>
                        <div className="font-medium">Unit {lease.unit?.unitNumber}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Monthly Rent:</span>
                        <div className="font-medium">${lease.monthlyRent.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Start Date:</span>
                        <div className="font-medium">{new Date(lease.startDate).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">End Date:</span>
                        <div className="font-medium">{new Date(lease.endDate).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Security Deposit:</span>
                        <div className="font-medium">${lease.securityDeposit?.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Days until expiration for active leases */}
                    {lease.status === "active" && (
                      <div className="text-sm text-gray-600">
                        {(() => {
                          const today = new Date();
                          const endDate = new Date(lease.endDate);
                          const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                          
                          if (daysLeft < 0) {
                            return <span className="text-red-600 font-medium">Expired {Math.abs(daysLeft)} days ago</span>;
                          } else if (daysLeft <= 30) {
                            return <span className="text-yellow-600 font-medium">Expires in {daysLeft} days</span>;
                          } else {
                            return <span>Expires in {daysLeft} days</span>;
                          }
                        })()}
                      </div>
                    )}
                  </div>
                  
                  {lease.status === "active" && (
                    <Button
                      variant="ghost"
                      onClick={() => { void handleTerminate(lease._id)}}
                      className="ml-4 text-muted-foreground hover:text-red-600 hover:bg-transparent"
                      title="Terminate Lease"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Terminate
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
