import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { TenantForm } from "./TenantForm";
import { Pencil, Plus } from "lucide-react";
import Spinner from "./ui/spinner";
import { Button } from "./ui/button";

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
          variant="outline"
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
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tenants yet</h3>
          <p className="text-gray-500 mb-4">Add tenants to start managing leases</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Tenant
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">All Tenants</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {tenants.map((tenant) => (
              <div key={tenant._id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="text-lg font-medium text-gray-900">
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
                        <span className="text-gray-600">Email:</span>
                        <div className="font-medium">{tenant.email}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Phone:</span>
                        <div className="font-medium">{tenant.phone}</div>
                      </div>
                      {tenant.emergencyContact && (
                        <div>
                          <span className="text-gray-600">Emergency Contact:</span>
                          <div className="font-medium">{tenant.emergencyContact}</div>
                        </div>
                      )}
                      {tenant.emergencyPhone && (
                        <div>
                          <span className="text-gray-600">Emergency Phone:</span>
                          <div className="font-medium">{tenant.emergencyPhone}</div>
                        </div>
                      )}
                    </div>

                    {tenant.activeLease && tenant.property && tenant.unit && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm">
                          <span className="text-gray-600">Current Property:</span>
                          <div className="font-medium">{tenant.property.name}</div>
                          <div className="text-gray-600">
                            Unit {tenant.unit.unitNumber} - ${tenant.activeLease.monthlyRent.toLocaleString()}/month
                          </div>
                          <div className="text-gray-600">
                            Lease: {new Date(tenant.activeLease.startDate).toLocaleDateString()} - {new Date(tenant.activeLease.endDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => {
                      setEditingTenant(tenant);
                      setShowForm(true);
                    }}
                    className="ml-4 text-gray-400 hover:text-blue-600"
                    title="Edit Tenant"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
