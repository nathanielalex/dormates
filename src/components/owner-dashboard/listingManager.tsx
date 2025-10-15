import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { ListingForm } from "./listingForm";
import { Property, PropertyData } from "@/types/property";
import {
  createProperty,
  deleteProperty,
  getPropertiesByOwner,
  updateProperty,
} from "@/firebase/services/property";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import ErrorPageComponent from "../Error";

export function ListingsManager() {
  const auth = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState<Property | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperties = async () => {
      if (!auth.user) return;
      try {
        setLoading(true);
        const userProperties = await getPropertiesByOwner(auth.user.uid);
        setProperties(userProperties);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        toast.error(`Failed to fetch properties: ${errorMessage}`);
        setError(`Failed to fetch properties: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [auth.user]);

  const handleSubmit = async (
    data: Omit<PropertyData, "id" | "createdAt" | "ownerId">
  ) => {
    if (!auth.user) {
      toast.error("You must be logged in to manage listings.");
      return;
    }

    setLoading(true);
    try {
      if (editingListing) {
        // --- UPDATE LOGIC ---
        await updateProperty(editingListing.id, data);

        // 2. Manually create the updated object for our local state
        const updatedPropertyInState: Property = {
          ...editingListing, // The old data (like id, createdAt)
          ...data, // The new data from the form
        };

        // 3. Update the state with the object we just created
        setProperties((prev) =>
          prev.map((p) =>
            p.id === editingListing.id ? updatedPropertyInState : p
          )
        );

        toast.success("Property successfully updated!");
      } else {
        // --- CREATE LOGIC ---
        const propertyData: Omit<PropertyData, "createdAt"> = {
          ...data,
          ownerId: auth.user.uid,
        };
        const newProperty = await createProperty(propertyData);
        setProperties((prev) => [...prev, newProperty]);
        toast.success("Property successfully created!");
      }
      setShowForm(false);
      setEditingListing(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      toast.error(`Operation failed: ${errorMessage}`);
      setError(`Operation failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (propertyId: string) => {
    setLoading(true);
    try {
      await deleteProperty(propertyId);
      setProperties((prev) =>
        prev.filter((property) => property.id !== propertyId)
      );
      toast.success("Property deleted.");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      toast.error(`Failed to delete property: ${errorMessage}`);
      setError(`Failed to delete property: ${errorMessage}`);
    } finally {
      setDeleteConfirm(null);
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (
    id: string,
    currentStatus: boolean
  ) => {
    const newStatus = !currentStatus;
    // Optimistic UI update for instant feedback
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isAvailable: newStatus } : p))
    );

    try {
      await updateProperty(id, { isAvailable: newStatus });
      toast.success(
        `Property marked as ${newStatus ? "available" : "unavailable"}.`
      );
    } catch (err) {
      // Revert UI on failure
      setProperties((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, isAvailable: currentStatus } : p
        )
      );
      const errorMessage = err instanceof Error ? err.message : String(err);
      toast.error(`Failed to update availability: ${errorMessage}`);
    }
  };

  if (loading && !properties.length) {
    return <div>Loading...</div>;
  }
  if (error) return <ErrorPageComponent message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Manage Rental Listings
          </h2>
          <p className="text-muted-foreground">
            Add, update, and manage your property listings
          </p>
        </div>
        <button
          onClick={() => {
            setEditingListing(null);
            setShowForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Listing
        </button>
      </div>

      {showForm ? (
        <ListingForm
          initialData={editingListing || undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingListing(null);
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((listing) => (
            <div
              key={listing.id}
              className="bg-card rounded-lg border overflow-hidden shadow-sm"
            >
              <div className="p-6 pb-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">
                      {listing.title}
                    </h3>
                    <p className="text-muted-foreground text-sm truncate">
                      {listing.address.street}, {listing.address.city}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleToggleAvailability(listing.id, listing.isAvailable)
                    }
                    className="p-1 rounded hover:bg-accent transition-colors ml-2"
                    title={
                      listing.isAvailable
                        ? "Mark as unavailable"
                        : "Mark as available"
                    }
                  >
                    {listing.isAvailable ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rent:</span>
                    <span className="font-semibold">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: listing.rent.currency,
                      }).format(listing.rent.amount)}
                      /{listing.rent.period}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rooms/Baths:</span>
                    <span>
                      {listing.totalRooms} rooms / {listing.totalBathrooms}{" "}
                      baths
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Move-in:</span>
                    <span>{formatDate(listing.leaseTerms.moveInDate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        listing.isAvailable
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {listing.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex border-t bg-muted/10">
                <button
                  onClick={() => {
                    setEditingListing(listing);
                    setShowForm(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 py-3 text-sm hover:bg-accent transition-colors"
                >
                  <Edit className="h-3 w-3" />
                  Edit
                </button>
                <button
                  onClick={() => setDeleteConfirm(listing.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors border-l"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Delete Listing</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this listing? This action cannot
              be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm border border-input rounded-lg hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteConfirm) handleDelete(deleteConfirm);
                }}
                className="px-4 py-2 text-sm bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
