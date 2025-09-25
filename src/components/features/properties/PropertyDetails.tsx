import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PropertyDetailsProps {
  propertyId: string;
  onBack: () => void;
}

export function PropertyDetails({ propertyId, onBack }: PropertyDetailsProps) {
  const property = useQuery(api.properties.get, { id: propertyId as any });
  const units = useQuery(api.units.listByProperty, { propertyId: propertyId as any });
  const updateUnit = useMutation(api.units.update);
  
  const [editingUnit, setEditingUnit] = useState<any>(null);
  const [unitForm, setUnitForm] = useState({
    unitNumber: "",
    squareFootage: "",
    bedrooms: "",
    bathrooms: "",
    monthlyRent: "",
    annualRent: "",
  });

  if (property === undefined || units === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const handleEditUnit = (unit: any) => {
    setEditingUnit(unit);
    setUnitForm({
      unitNumber: unit.unitNumber,
      squareFootage: unit.squareFootage?.toString() || "",
      bedrooms: unit.bedrooms?.toString() || "",
      bathrooms: unit.bathrooms?.toString() || "",
      monthlyRent: unit.monthlyRent?.toString() || "",
      annualRent: unit.annualRent?.toString() || "",
    });
  };

  const handleUpdateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;

    try {
      await updateUnit({
        id: editingUnit._id,
        unitNumber: unitForm.unitNumber,
        squareFootage: unitForm.squareFootage ? parseInt(unitForm.squareFootage) : undefined,
        bedrooms: unitForm.bedrooms ? parseInt(unitForm.bedrooms) : undefined,
        bathrooms: unitForm.bathrooms ? parseFloat(unitForm.bathrooms) : undefined,
        monthlyRent: parseFloat(unitForm.monthlyRent),
        annualRent: parseFloat(unitForm.annualRent),
      });
      
      setEditingUnit(null);
      toast.success("Unit updated successfully");
    } catch (error) {
      toast.error("Failed to update unit");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="link"
          onClick={onBack}
        >
          ← Back to Properties
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
            <p className="text-gray-600">{property.address}</p>
            {property.description && (
              <p className="text-gray-500 mt-2">{property.description}</p>
            )}
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">Property Type</div>
            <div className="font-medium capitalize">{property.type.replace('-', ' ')}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{property.totalUnits}</div>
            <div className="text-sm text-blue-800">Total Units</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{units.filter(u => u.isOccupied).length}</div>
            <div className="text-sm text-green-800">Occupied</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">{units.filter(u => !u.isOccupied).length}</div>
            <div className="text-sm text-gray-800">Vacant</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Units</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {units.map((unit) => (
            <div key={unit._id} className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-2">
                    <h4 className="text-lg font-medium text-gray-900">
                      Unit {unit.unitNumber}
                    </h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      unit.isOccupied 
                        ? "bg-green-100 text-green-800" 
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {unit.isOccupied ? "Occupied" : "Vacant"}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span>Rent:</span>
                      <div className="font-medium">₦{unit.annualRent ? unit.annualRent.toLocaleString() : 0}/year</div>
                    </div>
                      <div>
                        <span>Size:</span>
                        <div className="font-medium">{unit.squareFootage ? unit.squareFootage : 0} sq ft</div>
                      </div>
                      <div>
                        <span>Bedrooms:</span>
                        <div className="font-medium">{unit.bedrooms ? unit.bedrooms : 0}</div>
                      </div>
                      <div>
                        <span>Bathrooms:</span>
                        <div className="font-medium">{unit.bathrooms ? unit.bathrooms : 0}</div>
                      </div>
                  </div>

                  {unit.currentTenant && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <div className="text-sm">
                        <span className="text-gray-600">Current Tenant:</span>
                        <div className="font-medium">
                          {unit.currentTenant.firstName} {unit.currentTenant.lastName}
                        </div>
                        <div className="text-gray-600">{unit.currentTenant.email}</div>
                        {unit.currentLease && (
                          <div className="text-gray-600">
                            Lease: {new Date(unit.currentLease.startDate).toLocaleDateString()} - {new Date(unit.currentLease.endDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => { void handleEditUnit(unit) }}
                  className="ml-4 text-gray-400 hover:text-primary"
                  title="Edit Unit"
                >
                  <Pencil size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Unit Modal */}
      {editingUnit && (
        <div className="fixed inset-0 bg-black opacity-90 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Edit Unit {editingUnit.unitNumber}</h3>
              <button
                onClick={(e) => { 
                  e.preventDefault();
                  void setEditingUnit(null);
                }}
                className="text-muted-foreground hover:text-destructive"
              >
                ✕
              </button>
            </div>

            <form onSubmit={(e) => { 
                e.preventDefault();
                void handleUpdateUnit(e);
              }} 
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Number
                </label>
                <input
                  type="text"
                  required
                  value={unitForm.unitNumber}
                  onChange={(e) => { void setUnitForm({ ...unitForm, unitNumber: e.target.value }) }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Rent (₦)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={unitForm.annualRent}
                  onChange={(e) => { setUnitForm({ ...unitForm, annualRent: e.target.value }) }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Square Footage
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={unitForm.squareFootage}
                    onChange={(e) => { setUnitForm({ ...unitForm, squareFootage: e.target.value }) }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={unitForm.bedrooms}
                    onChange={(e) => { void setUnitForm({ ...unitForm, bedrooms: e.target.value }) }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={unitForm.bathrooms}
                  onChange={(e) => setUnitForm({ ...unitForm, bathrooms: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex space-x-3 pt-4 w-full justify-between">
                <Button
                  variant="outline"
                  type="button"
                  onClick={(e) => { 
                    e.preventDefault();
                    void setEditingUnit(null);
                  }}
                  className="w-full"
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  type="submit"
                  className="w-full"
                >
                  Update Unit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
