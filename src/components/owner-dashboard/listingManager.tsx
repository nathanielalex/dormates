// src/components/owner-dashboard/ListingsManager.tsx
import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { ListingForm } from "./listingForm"; // Assuming ListingForm is also updated
import { Property, PropertyData } from "@/types/property";
import {
  createProperty,
  deleteProperty,
  getPropertiesByOwner,
} from "@/firebase/services/property";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import ErrorPageComponent from "../Error";

export function ListingsManager() {
  const auth = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState<PropertyData | null>(
    null
  );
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
        // setError(`Failed to fetch properties: ${err}`);
        toast(`Failed to fetch properties: ${err}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [auth.user]); // Run when userId changes

  const handleSubmit = async (
    data: Omit<PropertyData, "id" | "createdAt" | "ownerId">
  ) => {
    if (editingListing) {
      // onUpdateListing(editingListing.id, data);
      setEditingListing(null);
    } else {
      if (!auth.user) {
        toast("User not authenticated");
        setError("User not authenticated");
        return;
      }
      const propertyData: Omit<PropertyData, "createdAt"> = {
        ...data,
        ownerId: auth.user.uid,
      } as PropertyData;
      try {
        setLoading(true);
        const newProperty = await createProperty(propertyData);
        // Append the newly created property to the local state
        setProperties((prev) => [...prev, newProperty]);
        toast("Property successfully created")
      } catch (err) {
        toast(`Failed to create property: ${err}`);
        setError(`Failed to create property: ${err}`);
      } finally {
        setLoading(false);
      }
    }
    setShowForm(false);
  };

  const handleDelete = async (propertyId: string) => {
    try {
      setLoading(true);
      await deleteProperty(propertyId);
      setProperties((prev) =>
        prev.filter((property) => property.id !== propertyId)
      );
      setDeleteConfirm(null);
    } catch (err) {
      toast(`Failed to delete property: ${err}`);
      setError(`Failed to delete property: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  // const handleToggleAvailability = (id: string, currentStatus: boolean) => {
  //   onUpdateListing(id, { isAvailable: !currentStatus });
  // };

  if (loading) {
    return <div>Loading...</div>;
  }
  if (error) return <ErrorPageComponent message={error}/>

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

      {showForm || editingListing ? (
        <ListingForm
          // Pass initialData instead of 'listing' for clarity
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
                    // onClick={() =>
                    //   handleToggleAvailability(listing.id, listing.isAvailable)
                    // }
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
                    <span className="text-muted-foreground">Type:</span>
                    <span>{listing.propertyType}</span>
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

                {listing.amenities.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-1">
                      {listing.amenities.slice(0, 3).map((amenity, index) => (
                        <span
                          key={index}
                          className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs"
                        >
                          {amenity}
                        </span>
                      ))}
                      {listing.amenities.length > 3 && (
                        <span className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs">
                          +{listing.amenities.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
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
                  handleDelete(deleteConfirm);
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
