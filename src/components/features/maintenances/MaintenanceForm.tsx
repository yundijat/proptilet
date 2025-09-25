import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Spinner from "@/components/ui/spinner";

interface MaintenanceFormProps {
  request?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function MaintenanceForm({ request, onClose, onSuccess }: MaintenanceFormProps) {
  const [formData, setFormData] = useState({
    propertyId: request?.propertyId || "",
    unitId: request?.unitId || "",
    tenantId: request?.tenantId || "",
    title: request?.title || "",
    description: request?.description || "",
    priority: request?.priority || "medium",
    status: request?.status || "open",
    assignedTo: request?.assignedTo || "",
    cost: request?.cost || "",
    notes: request?.notes || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const properties = useQuery(api.properties.list, {});
  const tenants = useQuery(api.tenants.list, {});
  const createRequest = useMutation(api.maintenance.create);
  const updateRequest = useMutation(api.maintenance.update);

  const [units, setUnits] = useState<any[]>([]);
  const getUnits = useQuery(
    api.units.listByProperty,
    formData.propertyId ? { propertyId: formData.propertyId } : "skip"
  );

  useEffect(() => {
    if (getUnits) {
      setUnits(getUnits);
    }
  }, [getUnits]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (request) {
        // Update existing request
        await updateRequest({
          id: request._id,
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          status: formData.status,
          cost: formData.cost ? parseFloat(formData.cost) : undefined,
          notes: formData.notes,
        });
      } else {
        // Create new request
        await createRequest({
          propertyId: formData.propertyId,
          unitId: formData.unitId || undefined,
          tenantId: formData.tenantId || undefined,
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
        });
      }
      onSuccess();
    } catch (error) {
      toast.error("Failed to save maintenance request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (properties === undefined || tenants === undefined) {
    return (
      <Spinner />
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {request ? "Edit Maintenance Request" : "New Maintenance Request"}
        </h2>
        <Button
          onClick={onClose}
          variant="ghost"
          className="text-muted-foreground hover:text-destructive hover:bg-transparent"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <form onSubmit={(e) => { 
        e.preventDefault();
        void handleSubmit(e);
      }} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property *
            </label>
            <select
              value={formData.propertyId}
              onChange={(e) => setFormData({ ...formData, propertyId: e.target.value, unitId: "" })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={!!request}
            >
              <option value="">Select Property</option>
              {properties.map((property) => (
                <option key={property._id} value={property._id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit (Optional)
            </label>
            <select
              value={formData.unitId}
              onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!formData.propertyId || !!request}
            >
              <option value="">Select Unit</option>
              {units.map((unit) => (
                <option key={unit._id} value={unit._id}>
                  Unit {unit.unitNumber}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tenant (Optional)
            </label>
            <select
              value={formData.tenantId}
              onChange={(e) => setFormData({ ...formData, tenantId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!!request}
            >
              <option value="">Select Tenant</option>
              {tenants.map((tenant) => (
                <option key={tenant._id} value={tenant._id}>
                  {tenant.firstName} {tenant.lastName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority *
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {request && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cost (₦)
              </label>
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Brief description of the issue"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Detailed description of the maintenance issue"
            required
          />
        </div>

        {request && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Additional notes or updates"
            />
          </div>
        )}

        <div className="flex space-x-3 pt-4 w-full justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            className="w-full"
            disabled={isSubmitting}
          >
            {request ? "Update Request" : "Create Request"}
          </Button>
        </div>
      </form>
    </div>
  );
}
