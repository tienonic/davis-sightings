"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sightingSchema, type SightingInput, MAX_IMAGES, MAX_IMAGE_SIZE } from "@/lib/validators/sighting";
import { useState } from "react";

interface SubmitSightingFormProps {
  campusId: string;
  onSuccess?: () => void;
}

export function SubmitSightingForm({ campusId, onSuccess }: SubmitSightingFormProps) {
  const [images, setImages] = useState<File[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SightingInput>({
    resolver: zodResolver(sightingSchema),
    defaultValues: { campus_id: campusId },
  });

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    setImageError(null);
    const files = Array.from(e.target.files ?? []);

    if (files.length > MAX_IMAGES) {
      setImageError(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const oversized = files.find((f) => f.size > MAX_IMAGE_SIZE);
    if (oversized) {
      setImageError(`Each image must be under 5MB`);
      return;
    }

    setImages(files);
  }

  async function onSubmit(data: SightingInput) {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/sightings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Submission failed");
      }

      onSuccess?.();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("campus_id")} />

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-300">
          Title
        </label>
        <input
          id="title"
          {...register("title")}
          className="mt-1 block w-full rounded bg-gray-800 px-3 py-2 text-white"
          placeholder="What did you see?"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-300">
          Description
        </label>
        <textarea
          id="description"
          {...register("description")}
          rows={4}
          className="mt-1 block w-full rounded bg-gray-800 px-3 py-2 text-white"
          placeholder="Describe the sighting..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-400">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="lat" className="block text-sm font-medium text-gray-300">
            Latitude
          </label>
          <input
            id="lat"
            type="number"
            step="any"
            {...register("lat", { valueAsNumber: true })}
            className="mt-1 block w-full rounded bg-gray-800 px-3 py-2 text-white"
          />
          {errors.lat && (
            <p className="mt-1 text-sm text-red-400">{errors.lat.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="lng" className="block text-sm font-medium text-gray-300">
            Longitude
          </label>
          <input
            id="lng"
            type="number"
            step="any"
            {...register("lng", { valueAsNumber: true })}
            className="mt-1 block w-full rounded bg-gray-800 px-3 py-2 text-white"
          />
          {errors.lng && (
            <p className="mt-1 text-sm text-red-400">{errors.lng.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="approx_area" className="block text-sm font-medium text-gray-300">
          Approximate Area
        </label>
        <input
          id="approx_area"
          {...register("approx_area")}
          className="mt-1 block w-full rounded bg-gray-800 px-3 py-2 text-white"
          placeholder="e.g., The Quad, Shields Library"
        />
      </div>

      <div>
        <label htmlFor="images" className="block text-sm font-medium text-gray-300">
          Photos (max {MAX_IMAGES}, 5MB each)
        </label>
        <input
          id="images"
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className="mt-1 block w-full text-gray-400"
        />
        {imageError && (
          <p className="mt-1 text-sm text-red-400">{imageError}</p>
        )}
      </div>

      {submitError && (
        <p className="text-sm text-red-400">{submitError}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-500 disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Report Sighting"}
      </button>
    </form>
  );
}
