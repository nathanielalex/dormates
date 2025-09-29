// src/components/owner-dashboard/ListingsManager.tsx
import { useState } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { RentalListing } from '@/types';
import { ListingForm } from './listingForm';

interface ListingsManagerProps {
  listings: RentalListing[];
  onAddListing: (listing: Omit<RentalListing, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateListing: (id: string, updates: Partial<RentalListing>) => void;
  onDeleteListing: (id: string) => void;
}

export function ListingsManager({
  listings,
  onAddListing,
  onUpdateListing,
  onDeleteListing,
}: ListingsManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState<RentalListing | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleSubmit = (data: Omit<RentalListing, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingListing) {
      onUpdateListing(editingListing.id, data);
      setEditingListing(null);
    } else {
      onAddListing(data);
    }
    setShowForm(false);
  };

  const handleToggleStatus = (id: string, currentStatus: boolean) => {
    onUpdateListing(id, { isActive: !currentStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Manage Rental Listings</h2>
          <p className="text-muted-foreground">
            Add, update, and manage your property listings
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Listing
        </button>
      </div>

      {showForm || editingListing ? (
        <ListingForm
          listing={editingListing || undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingListing(null);
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <div key={listing.id} className="bg-card rounded-lg border overflow-hidden shadow-sm">
              <div className="p-6 pb-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{listing.title}</h3>
                    <p className="text-muted-foreground text-sm truncate">
                      {listing.address}, {listing.city}, {listing.state}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleStatus(listing.id, listing.isActive)}
                    className="p-1 rounded hover:bg-accent transition-colors ml-2"
                  >
                    {listing.isActive ? (
                      <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Price:</span>
                    <span className="font-semibold">${listing.price}/month</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bed/Bath:</span>
                    <span>{listing.bedrooms}bd / {listing.bathrooms}ba</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Available:</span>
                    <span>{new Date(listing.availableFrom).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        listing.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {listing.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                
                {listing.amenities.length > 0 && (
                  <div className="mt-3">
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
              
              <div className="flex border-t bg-muted/50">
                <button
                  onClick={() => setEditingListing(listing)}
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

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-2">Delete Listing</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this listing? This action cannot be undone.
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
                  onDeleteListing(deleteConfirm);
                  setDeleteConfirm(null);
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