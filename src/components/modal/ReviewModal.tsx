"use client";

import React, { useEffect, useState } from "react";
import { Order, OrderReview } from "@/types/cafe";
import { useOrderStore } from "@/store/order-store";
import { X, Star, Check } from "lucide-react";

interface ReviewModalProps {
  order: Order;
  onClose: () => void;
  onSubmitted?: (review: OrderReview) => void;
}

const REVIEW_TAGS = [
  "Delicious Taste",
  "Hot & Fresh",
  "Eco Packaging",
  "Super Fast Delivery",
  "Authentic Brew",
  "Generous Portions",
];

export function ReviewModal({ order, onClose, onSubmitted }: ReviewModalProps) {
  const { addOrderReview } = useOrderStore();
  const [rating, setRating] = useState(order.review?.rating ?? 5);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    order.review?.tags?.length ? order.review.tags : ["Delicious Taste", "Hot & Fresh"],
  );
  const [comment, setComment] = useState(order.review?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setRating(order.review?.rating ?? 5);
    setSelectedTags(order.review?.tags?.length ? order.review.tags : ["Delicious Taste", "Hot & Fresh"]);
    setComment(order.review?.comment ?? "");
    setError("");
    setSubmitted(false);
  }, [order.id, order.review]);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    let savedReview: OrderReview = {
      rating,
      tags: selectedTags,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      if (!order.id.startsWith("demo-")) {
        const response = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            phone: order.customer.phone,
            customerName: order.customer.name,
            rating,
            tags: selectedTags,
            comment: comment.trim(),
          }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
          review?: OrderReview;
        };
        if (!response.ok) {
          throw new Error(data.message || "Unable to save your review. Please try again.");
        }
        if (data.review) {
          savedReview = data.review;
        }
      }

      addOrderReview(order.id, savedReview);
      onSubmitted?.(savedReview);
      setSubmitted(true);
      window.setTimeout(() => {
        onClose();
      }, 1100);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save your review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 backdrop-blur-sm animate-in fade-in duration-200 sm:items-center sm:p-4">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 max-h-[calc(100dvh-1rem)] w-full max-w-md space-y-5 overflow-y-auto rounded-2xl border border-[#E8DCB8] bg-[#FAF7F2] p-4 shadow-floating sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
              {order.review ? "Update Your Food Review" : "Rate Your Experience"}
            </h3>
            <span className="text-xs text-[#7A5E38]">
              Order #{order.orderNumber} • Cake Roven
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#2B1D14] shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#2B1D14]">
              Thank You!
            </h4>
            <p className="text-xs text-[#7A5E38]">
              Your review has been saved and published to Cake Roven Guest Reviews.
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Star Rating */}
            <div className="flex items-center justify-center gap-1 py-2 sm:gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  aria-label={`Rate ${star} out of 5 stars`}
                  onClick={() => setRating(star)}
                  className="grid h-11 w-11 place-items-center rounded-lg transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DD6B20]"
                >
                  <Star
                    className={`h-7 w-7 sm:h-8 sm:w-8 ${
                      star <= rating
                        ? "text-amber-400 fill-amber-400"
                        : "text-stone-300"
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Quick Feedback Tags */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#2B1D14] block">
                What did you love most?
              </span>
              <div className="flex flex-wrap gap-1.5">
                {REVIEW_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`inline-flex min-h-11 items-center rounded-xl border px-3 py-2 text-sm transition-all ${
                        isSelected
                          ? "bg-[#DD6B20] text-white border-[#DD6B20] font-bold"
                          : "bg-white text-[#5C4326] border-[#E8DCB8] hover:border-[#B89B6C]"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#2B1D14] block">
                Write a Review (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on the taste, freshness, packaging, or delivery speed..."
                rows={3}
                className="w-full text-base sm:text-xs p-3 rounded-xl border border-[#E8DCB8] outline-none bg-white focus:border-[#DD6B20]"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-11 py-3 rounded-xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white font-bold text-xs shadow-xs transition-all active:scale-95 disabled:opacity-60"
            >
              {submitting ? "Saving Review…" : order.review ? "Update Review" : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
