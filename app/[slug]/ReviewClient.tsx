"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy, ArrowRight } from "lucide-react";

interface ReviewClientProps {
    businessName: string;
    googleReviewLink: string;
    logoUrl: string | null;
    slug: string;
    services: string[];
}

const RATINGS = ["Bad", "Good", "Best"] as const;
type Rating = typeof RATINGS[number];

const STEPS = [
    { key: "experience", label: "How was your overall experience?", emoji: "✨" },
    { key: "staff", label: "How was the staff?", emoji: "🤝" },
    { key: "cleanliness", label: "How was the cleanliness?", emoji: "🧹" },
] as const;

type CategoryKey = typeof STEPS[number]["key"];
import reviewTemplates from "@/data/reviews.json";
function generateReview(
    businessName: string,
    ratings: Record<CategoryKey, Rating | null>,
    serviceName: string | null
): string {
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const serviceText = serviceName ? serviceName.toLowerCase() : "my visit";

    // Spintax dictionary for word swapping
    const applySpintax = (text: string) => {
        const synonyms: Record<string, string[]> = {
            "outstanding": ["amazing", "fantastic", "stellar", "incredible", "top-tier"],
            "good": ["nice", "great", "pleasant", "lovely", "solid"],
            "friendly": ["welcoming", "kind", "warm", "super nice", "helpful"],
            "clean": ["spotless", "tidy", "well-kept", "immaculate"],
            "amazing": ["awesome", "fantastic", "incredible", "unreal"],
            "excellent": ["superb", "brilliant", "outstanding", "great"],
            "place": ["location", "clinic", "office"],
            "staff": ["team", "people here", "staff here"],
        };
        let result = text;
        for (const [word, replacements] of Object.entries(synonyms)) {
            if (Math.random() > 0.5) { // 50% chance to swap a word if it appears
                const regex = new RegExp(`\\b${word}\\b`, 'gi');
                result = result.replace(regex, (match) => {
                    const replacement = pick(replacements);
                    if (match[0] === match[0].toUpperCase()) {
                        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
                    }
                    return replacement;
                });
            }
        }
        return result;
    };

    // Calculate rating stats
    const allRatings = Object.values(ratings).filter(Boolean) as Rating[];
    if (allRatings.length === 0) return "";
    const avgIndex = allRatings.reduce((sum, r) => sum + RATINGS.indexOf(r), 0) / allRatings.length;
    const isHigh = avgIndex >= 1.5;
    const isBest = avgIndex >= 1.8;

    // 1. Collect experience part (ALWAYS FIRST)
    let experiencePart = "";
    if (ratings.experience) {
        const templates = (reviewTemplates as any)["experience"][ratings.experience] as string[];
        experiencePart = applySpintax(pick(templates).replace(/{businessName}/g, businessName).replace(/{serviceName}/g, serviceText));
    }

    // 2. Collect middle parts (staff, cleanliness)
    let middleParts: string[] = [];
    for (const key of ["staff", "cleanliness"] as const) {
        const rating = ratings[key];
        if (rating) {
            const templates = (reviewTemplates as any)[key][rating] as string[];
            middleParts.push(applySpintax(pick(templates).replace(/{businessName}/g, businessName).replace(/{serviceName}/g, serviceText)));
        }
    }
    middleParts = middleParts.sort(() => Math.random() - 0.5);

    const rec = reviewTemplates.recommendation;
    let recPart = "";
    if (isHigh) recPart = pick(rec.high);
    else if (avgIndex >= 0.8) recPart = pick(rec.good);
    else if (avgIndex >= 0.4) recPart = pick(rec.average);
    else recPart = pick(rec.low);

    // 3. Length Constraints (Humanization)
    let selectedParts: string[] = [];
    const lengthRand = Math.random();

    if (lengthRand < 0.1) {
        // 10% chance: Just the recommendation or just the experience (super short)
        selectedParts = Math.random() > 0.5 ? [recPart] : [experiencePart];
    } else if (lengthRand < 0.4) {
        // 30% chance: Experience + Recommendation (2 sentences)
        selectedParts = [experiencePart, recPart];
    } else if (lengthRand < 0.8) {
        // 40% chance: Experience + 1 Detail + Recommendation (3 sentences)
        selectedParts = [experiencePart, middleParts[0], recPart];
    } else {
        // 20% chance: Full review (4 sentences)
        selectedParts = [experiencePart, ...middleParts, recPart];
    }

    selectedParts = selectedParts.filter(Boolean); // Clean any undefined

    // 4. Add dynamic connectors/glue words occasionally
    const glueWords = ["Also, ", "Plus, ", "And ", "Not to mention, "];
    if (selectedParts.length > 2 && Math.random() > 0.4) {
        const glueIndex = 1;
        const targetStr = selectedParts[glueIndex];
        if (targetStr && !targetStr.startsWith("I ") && !targetStr.startsWith(businessName)) {
            selectedParts[glueIndex] = pick(glueWords) + targetStr.charAt(0).toLowerCase() + targetStr.slice(1);
        }
    }

    let finalReview = selectedParts.join(" ");

    // 5. Enthusiasm Capitalization
    if (isBest && Math.random() > 0.6) {
        const wordsToCaps = ["amazing", "fantastic", "best", "superb", "outstanding", "incredible", "highly"];
        for (const w of wordsToCaps) {
            const regex = new RegExp(`\\b${w}\\b`, 'i');
            if (regex.test(finalReview)) {
                finalReview = finalReview.replace(regex, w.toUpperCase());
                break; // Just one word yelled
            }
        }
    }

    // 6. Emojis
    if (isHigh && Math.random() > 0.5) {
        const positiveEmojis = ["✨", "👍", "😊", "🙌", "🔥", "💯", "👌", "⭐"];
        finalReview += " " + pick(positiveEmojis);
        if (Math.random() > 0.7) finalReview += pick(positiveEmojis); // Sometimes a double emoji
    } else if (!isHigh && avgIndex < 0.8 && Math.random() > 0.7) {
        const negativeEmojis = ["😞", "👎", "😕", "😬"];
        finalReview += " " + pick(negativeEmojis);
    }

    // 7. Lazy Typer (Punctuation and Case variations)
    const lazyRand = Math.random();
    if (lazyRand > 0.8) {
        // All lowercase
        finalReview = finalReview.toLowerCase();
    }

    // Punctuation quirks around the end
    if (Math.random() > 0.7) {
        // Remove trailing period (common in mobile)
        finalReview = finalReview.replace(/\.$/, "");
    } else if (Math.random() > 0.8 && isHigh) {
        // Double/Triple exclamation
        finalReview = finalReview.replace(/\.$/, pick(["!!", "!!!", "!"]));
    }

    return finalReview.trim();
}

function RatingButton({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
    const isBest = label === "Best";

    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full px-5 py-4 rounded-2xl text-base transition-all duration-300 border text-left ${selected
                ? "bg-zinc-900 text-white border-zinc-900 font-medium"
                : `bg-transparent hover:bg-zinc-50 hover:border-zinc-400 ${isBest
                    ? "border-zinc-300 text-zinc-800 font-medium shadow-sm"
                    : "border-zinc-200 text-zinc-600 font-normal"
                }`
                }`}
        >
            {label}
        </button>
    );
}

export default function ReviewClient({ businessName, googleReviewLink, logoUrl, slug, services }: ReviewClientProps) {
    const hasServices = services && services.length > 0;
    const [currentStep, setCurrentStep] = useState(hasServices ? -1 : 0);
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [ratings, setRatings] = useState<Record<CategoryKey, Rating | null>>({
        experience: null,
        staff: null,
        cleanliness: null,
    });
    const [copied, setCopied] = useState(false);
    const [animating, setAnimating] = useState(false);

    const isComplete = currentStep >= STEPS.length;
    const step = (!isComplete && currentStep >= 0) ? STEPS[currentStep] : null;

    const handleServiceSelect = (service: string) => {
        if (animating) return;
        setSelectedService(service);
        setAnimating(true);
        setTimeout(() => {
            setCurrentStep(0);
            setAnimating(false);
        }, 400);
    };

    const handleRating = (rating: Rating) => {
        if (!step || animating) return;

        setRatings((prev) => ({ ...prev, [step.key]: rating }));

        setAnimating(true);
        setTimeout(() => {
            setCurrentStep((prev) => prev + 1);
            setAnimating(false);
        }, 400);
    };

    const [generatedReview, setGeneratedReview] = useState("");
    const [editableReview, setEditableReview] = useState("");
    const [feedbackSent, setFeedbackSent] = useState(false);
    const [isSendingFeedback, setIsSendingFeedback] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const isLowRating = Object.values(ratings).some((r) => r === "Bad");

    useEffect(() => {
        if (isComplete && generatedReview === "") {
            const review = generateReview(businessName, ratings, selectedService);
            setGeneratedReview(review);

            // For good ratings, prepopulate with the generated text. For bad ratings, leave empty.
            if (!isLowRating) {
                setEditableReview(review);
            }

            // Increment count
            fetch("/api/review/count", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug }),
            }).catch(() => { });
        }
    }, [isComplete, generatedReview, businessName, ratings, selectedService, slug, isLowRating]);

    // Auto-focus logic
    useEffect(() => {
        if (isComplete && !feedbackSent && textareaRef.current) {
            // Small delay to let the slide-in animation finish so cursor doesn't jump weirdly
            setTimeout(() => {
                textareaRef.current?.focus();
                // Move cursor to the end
                const len = textareaRef.current?.value.length || 0;
                textareaRef.current?.setSelectionRange(len, len);
            }, 550);
        }
    }, [isComplete, feedbackSent]);

    const handleSendFeedback = async () => {
        setIsSendingFeedback(true);
        try {
            await fetch("/api/review/feedback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    slug,
                    message: editableReview,
                    ratings,
                    serviceName: selectedService
                }),
            });
            setFeedbackSent(true);
        } catch (error) {
            console.error("Failed to send feedback", error);
        } finally {
            setIsSendingFeedback(false);
        }
    };

    const handleCopyAndRedirect = async () => {
        await navigator.clipboard.writeText(editableReview);
        setCopied(true);
        setTimeout(() => {
            window.open(googleReviewLink, "_blank");
        }, 300);
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(editableReview);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Progress bar width
    const progress = (currentStep / STEPS.length) * 100;

    // Check if the user has added anything
    const originalWordCount = generatedReview.trim().split(/\s+/).filter(Boolean).length;
    const currentWordCount = editableReview.trim().split(/\s+/).filter(Boolean).length;

    // For low ratings, ensure they wrote something. 
    // For good ratings, ensure current text is different AND has equal or more words.
    const hasAddedText = isLowRating
        ? editableReview.trim().length > 0
        : (currentWordCount > originalWordCount) || (editableReview.trim() !== generatedReview.trim() && currentWordCount >= originalWordCount);

    return (
        <div className="flex flex-col min-h-screen bg-white font-sans selection:bg-zinc-900 selection:text-white">
            {/* Progress bar */}
            <div className="fixed top-0 left-0 w-full h-1 bg-zinc-100 z-50">
                <div
                    className="h-full bg-zinc-900 transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-6">
                <div className="w-full max-w-sm flex flex-col items-center">
                    {/* Logo */}
                    {logoUrl ? (
                        <div className="w-16 h-16 mb-5 rounded-2xl overflow-hidden border border-zinc-100 shadow-sm shrink-0">
                            <img src={logoUrl} alt={`${businessName} logo`} className="w-full h-full object-cover" />
                        </div>
                    ) : (
                        <div className="w-16 h-16 mb-5 rounded-2xl bg-zinc-50 border border-zinc-100 shadow-sm flex items-center justify-center shrink-0">
                            <span className="text-xl font-semibold text-zinc-300">
                                {businessName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}

                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-widest mb-8">
                        {businessName}
                    </p>

                    {/* Service Selection Step (Step -1) */}
                    {!isComplete && currentStep === -1 && (
                        <div className="w-full text-center animate-in fade-in slide-in-from-right-8 duration-400">
                            <span className="text-4xl mb-4 block">👋</span>
                            <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 mb-2 tracking-tight">
                                Which service did you use?
                            </h2>
                            <p className="text-sm text-zinc-400 mb-10">
                                Select one to proceed
                            </p>

                            <div className="flex flex-col gap-3">
                                {services.map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => handleServiceSelect(s)}
                                        className="w-full px-5 py-4 rounded-2xl text-base transition-all duration-300 border text-left bg-transparent text-zinc-800 font-medium border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Current Question Stepper */}
                    {!isComplete && currentStep >= 0 && step && (
                        <div
                            key={`step-${currentStep}`}
                            className="w-full text-center animate-in fade-in slide-in-from-right-8 duration-400"
                        >
                            <span className="text-4xl mb-4 block">{step.emoji}</span>
                            <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 mb-2 tracking-tight">
                                {step.label}
                            </h2>
                            <p className="text-sm text-zinc-400 mb-10">
                                {currentStep + 1} of {STEPS.length}
                            </p>

                            <div className="space-y-3">
                                {RATINGS.map((r) => (
                                    <RatingButton
                                        key={r}
                                        label={r}
                                        selected={ratings[step.key] === r}
                                        onClick={() => handleRating(r)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Review Result */}
                    {isComplete && (
                        <div className="w-full text-center animate-in fade-in slide-in-from-bottom-8 duration-500">
                            {feedbackSent ? (
                                <div className="py-8">
                                    <span className="text-4xl mb-4 block">🙏</span>
                                    <h2 className="text-2xl font-semibold text-zinc-900 mb-2">
                                        Thank you for your feedback
                                    </h2>
                                    <p className="text-sm text-zinc-500">
                                        Your response has been sent directly to our management team. We appreciate you taking the time to help us improve.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <span className="text-4xl mb-4 block">{isLowRating ? "📝" : "🎉"}</span>
                                    <h2 className="text-2xl font-semibold text-zinc-900 mb-2">
                                        {isLowRating ? "We'd love your feedback" : "Your review is almost ready."}
                                    </h2>
                                    <p className="text-sm text-zinc-500 mb-8">
                                        {isLowRating
                                            ? "Please write a few words to share your thoughts with our management team."
                                            : "Please add at least one more word to personalize it."}
                                    </p>

                                    <div className={`relative rounded-2xl border text-left bg-zinc-50 mb-4 overflow-hidden transition-colors duration-300 ${!hasAddedText ? "border-amber-400 ring-2 ring-amber-400/20" : "border-zinc-200"}`}>
                                        <textarea
                                            ref={textareaRef}
                                            value={editableReview}
                                            onChange={(e) => setEditableReview(e.target.value)}
                                            rows={6}
                                            className="w-full text-sm leading-relaxed text-zinc-700 bg-transparent p-5 pr-12 resize-none outline-none focus:outline-none focus:ring-0"
                                            placeholder="Write your feedback here..."
                                        />
                                        {!isLowRating && hasAddedText && (
                                            <button
                                                onClick={handleCopy}
                                                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900 transition-colors"
                                                title="Copy review"
                                            >
                                                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                            </button>
                                        )}
                                    </div>

                                    {!isLowRating && copied && (
                                        <p className="text-xs text-green-600 font-medium mb-4 animate-in fade-in duration-200">
                                            ✓ Copied to clipboard
                                        </p>
                                    )}

                                    {isLowRating ? (
                                        <button
                                            onClick={handleSendFeedback}
                                            disabled={isSendingFeedback || !hasAddedText}
                                            className="flex w-full justify-center items-center gap-2 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-4 text-base font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSendingFeedback ? "Sending..." : "Send to Management"}
                                            {!isSendingFeedback && <ArrowRight className="h-4 w-4" />}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={hasAddedText ? handleCopyAndRedirect : undefined}
                                            disabled={!hasAddedText}
                                            className={`flex w-full justify-center items-center gap-2 rounded-2xl text-white px-4 py-4 text-base font-medium transition-colors shadow-sm ${hasAddedText ? "bg-[#4285F4] hover:bg-[#3367D6]" : "bg-zinc-300 cursor-not-allowed"
                                                }`}
                                        >
                                            {hasAddedText ? "Paste on Google Reviews" : "Add text to continue"}
                                            {hasAddedText && <ArrowRight className="h-4 w-4" />}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
