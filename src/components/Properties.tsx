import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { PropertyForm } from "./PropertyForm";
import { PropertyDetails } from "./PropertyDetails";
import { Pencil, Trash } from "lucide-react";
import Spinner from "./ui/spinner";
import { Button } from "./ui/button";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { withErrorBoundary } from "./ErrorBoundary";

function PropertiesComponent() {
  const properties = useQuery(api.properties.list, { includeArchived: false });
  const [showForm, setShowForm] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [editingProperty, setEditingProperty] = useState<any>(null);

  const deleteProperty = useMutation(api.properties.deleteProperty);
  const { handleAsyncError } = useErrorHandler();

  if (properties === undefined) {
    return (
      <Spinner />
    );
  }

  const handleDelete = async (propertyId: string) => {
    if (!confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
      return;
    }

    await handleAsyncError(
      async () => {
        await deleteProperty({ id: propertyId as any });
        return "Property deleted successfully";
      },
      "Delete Property"
    );
  };

  if (selectedProperty) {
    return (
      <PropertyDetails
        propertyId={selectedProperty}
        onBack={() => setSelectedProperty(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center">
        <Button
          onClick={() => setShowForm(true)}
        >
          Add Property
        </Button>
      </div>

      {showForm && (
        <PropertyForm
          property={editingProperty}
          onClose={() => {
            setShowForm(false);
            setEditingProperty(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingProperty(null);
          }}
        />
      )}

      {properties.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🏠</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No properties yet</h3>
          <p className="text-gray-500 mb-4">Get started by adding your first property</p>
          <Button
            variant='outline'
            onClick={() => setShowForm(true)}
          >
            Add Property
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property._id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{property.name}</h3>
                    <p className="text-sm text-gray-600">{property.address}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingProperty(property);
                        setShowForm(true);
                      }}
                      className="text-muted-foreground hover:text-primary"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    {/* <button
                      onClick={() => handleArchive(property._id)}
                      className="text-gray-400 hover:text-yellow-600"
                      title="Archive"
                    >
                      <Archive size={16} />
                    </button> */}
                    <button
                      onClick={() => { void handleDelete(property._id); }}
                      className="text-muted-foreground hover:text-red-600"
                      title="Delete"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium capitalize">{property.type.replace('-', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Units:</span>
                    <span className="font-medium">{property.totalUnits}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Occupied:</span>
                    <span className="font-medium">{property.occupiedUnits}/{property.unitCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Occupancy Rate:</span>
                    <span className="font-medium">
                      {property.unitCount > 0 
                        ? Math.round((property.occupiedUnits / property.unitCount) * 100)
                        : 0}%
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedProperty(property._id)}
                  className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Export with error boundary
export const Properties = withErrorBoundary(PropertiesComponent, {
  onError: (error, errorInfo) => {
    console.error('Properties component error:', error, errorInfo);
  }
});
