import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useListing } from '@/api/hooks/useListings';
import { useUpdateListing } from '@/api/hooks/useListingMutations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Spinner } from '@/components/ui/Spinner';
import { FoodCategory } from '@/types/enums.types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const categoryOptions = Object.values(FoodCategory).map((c) => ({
  value: c,
  label: c.charAt(0).toUpperCase() + c.slice(1),
}));

export function EditListing() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: listing, isLoading } = useListing(id!);
  const updateMutation = useUpdateListing();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FoodCategory>(FoodCategory.Other);
  const [pickupAddress, setPickupAddress] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (listing) {
      setTitle(listing.title);
      setDescription(listing.description);
      setCategory(listing.category);
      setPickupAddress(listing.pickupAddress);
      if (listing.expiryDate) {
        setExpiryDate(format(listing.expiryDate.toDate(), 'yyyy-MM-dd'));
      }
    }
  }, [listing]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!listing) {
    return <div className="text-center py-12 text-gray-600">Listing not found</div>;
  }

  if (user?.uid !== listing.donorId) {
    navigate('/');
    return null;
  }

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!pickupAddress.trim()) e.pickupAddress = 'Pickup address is required';
    if (!expiryDate) e.expiryDate = 'Expiry date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;

    try {
      await updateMutation.mutateAsync({
        id: id!,
        title: title.trim(),
        description: description.trim(),
        category,
        pickupAddress: pickupAddress.trim(),
        expiryDate: new Date(expiryDate),
        imageFile,
        donorId: user.uid,
      });
      toast.success('Listing updated!');
      navigate(`/listings/${id}`);
    } catch {
      toast.error('Failed to update listing');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Listing</h1>

      <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-gray-200 p-6">
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            id="description"
            className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
        </div>

        <Select
          label="Category"
          options={categoryOptions}
          value={category}
          onChange={(e) => setCategory(e.target.value as FoodCategory)}
        />

        <Input
          label="Pickup Address"
          value={pickupAddress}
          onChange={(e) => setPickupAddress(e.target.value)}
          error={errors.pickupAddress}
        />

        <Input
          label="Expiry Date"
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          error={errors.expiryDate}
        />

        <ImageUpload onFileSelect={setImageFile} currentImageUrl={listing.imageUrl} />

        <div className="flex gap-3">
          <Button type="submit" className="flex-1" loading={updateMutation.isPending}>
            Save Changes
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
