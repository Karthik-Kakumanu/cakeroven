"use client";

import React, { useState } from "react";
import { Order, OrderReview } from "@/types/cafe";
import { useOrderStore } from "@/store/order-store";
import { X, Star, Sparkles, Check } from "lucide-react";

interface ReviewModalProps {
  order: Order;
  onClose: () => void;
}

const REVIEW_TAGS = [
  "Delicious Taste",
  "Hot & Fresh",
  "Eco Packaging",
  "Super Fast Delivery",
  "Authentic Brew",
  "Generous Portions",
];

export function ReviewModal({ order, onClose }: ReviewModalProps) {
  const { addOrderReview } = useOrderStore();
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Delicious Taste",
    "Hot & Fresh",
  ]);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const review: OrderReview = {
      rating,
      tags: selectedTags,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    addOrderReview(order.id, review);
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 bg-[#FAF7F2] w-full max-w-md rounded-3xl p-6 shadow-floating border border-[#E8DCB8] space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
              Rate Your Experience
            </h3>
            <span className="text-xs text-[#7A5E38]">
              Order #{order.orderNumber} • Cake Roven
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white text-[#2B1D14] flex items-center justify-center shadow-xs"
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
              Your feedback helps our barista and chefs keep crafting the best coffee and bakes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Star Rating */}
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-125 transition-transform"
                >
                  <Star
                    className={`w-8 h-8 ${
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
                      className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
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
                placeholder="Share your thoughts on the coffee roast, food temperature, or delivery speed..."
                rows={3}
                className="w-full text-xs p-3 rounded-xl border border-[#E8DCB8] outline-none bg-white focus:border-[#DD6B20]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white font-bold text-xs shadow-xs transition-all active:scale-95"
            >
              Submit Review
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
