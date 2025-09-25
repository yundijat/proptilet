import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import { TenantForm } from "./TenantForm";
import { Pencil, Plus, Users } from "lucide-react";
import Spinner from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

export function Tenants() {
  const tenants = useQuery(api.tenants.list);
  const [showForm, setShowForm] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);

  if (tenants === undefined) {
    return (
      <Spinner />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center">
        <Button
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Tenant
        </Button>
      </div>

      {showForm && (
        <TenantForm
          tenant={editingTenant}
          onClose={() => {
            setShowForm(false);
            setEditingTenant(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingTenant(null);
            toast.success(editingTenant ? "Tenant updated" : "Tenant created");
          }}
        />
      )}

      {tenants.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No tenants yet</h3>
          <p className="mb-4">Add tenants to start managing leases</p>
          <Button
            variant="outline"
            onClick={() => setShowForm(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Tenant
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium">All Tenants</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {tenants.map((tenant) => (
              <div key={tenant._id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="text-lg font-medium">
                        {tenant.firstName} {tenant.lastName}
                      </h4>
                      {tenant.activeLease && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                          Active Lease
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span>Email:</span>
                        <div className="font-medium">{tenant.email}</div>
                      </div>
                      <div>
                        <span>Phone:</span>
                        <div className="font-medium">{tenant.phone}</div>
                      </div>
                      {tenant.emergencyContact && (
                        <div>
                          <span>Emergency Contact:</span>
                          <div className="font-medium">{tenant.emergencyContact}</div>
                        </div>
                      )}
                      {tenant.emergencyPhone && (
                        <div>
                          <span>Emergency Phone:</span>
                          <div className="font-medium">{tenant.emergencyPhone}</div>
                        </div>
                      )}
                    </div>

                    {tenant.activeLease && tenant.property && tenant.unit && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm">
                          <span>Current Property:</span>
                          <div className="font-medium">{tenant.property.name}</div>
                          <div>
                            Unit {tenant.unit.unitNumber} - ${tenant.activeLease.monthlyRent.toLocaleString()}/month
                          </div>
                          <div>
                            Lease: {new Date(tenant.activeLease.startDate).toLocaleDateString()} - {new Date(tenant.activeLease.endDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setEditingTenant(tenant);
                      setShowForm(true);
                    }}
                    className="ml-4 text-muted-foreground hover:text-primary cursor-pointer"
                    title="Edit Tenant"
                  >
                    <Pencil size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
