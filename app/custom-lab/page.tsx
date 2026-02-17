"use client";

import { useState, useCallback, useReducer } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "../../components/layout/Header";
import { FileUploadZone } from "../../components/ui/FileUploadZone";
import { submitCustomJob, type CustomJobResponse } from "../../lib/api";

// ───────────────────────────────────────────────────────────
// Custom Lab — multi-step design request form
// Spec: §7 Custom Lab User Flow
// ───────────────────────────────────────────────────────────

// --- Types ---

interface UploadedFile {
  file: File;
  preview: string;
}

interface FormState {
  // Step 1: Contact
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  contactMethod: "zalo" | "phone" | "email";
  // Step 2: Project
  projectTitle: string;
  description: string;
  category: string;
  files: UploadedFile[];
  timeline: "urgent" | "standard" | "flexible";
  // Validation
  errors: Record<string, string>;
}

type FormAction =
  | { type: "SET_FIELD"; field: string; value: string }
  | { type: "SET_CONTACT_METHOD"; value: "zalo" | "phone" | "email" }
  | { type: "SET_TIMELINE"; value: "urgent" | "standard" | "flexible" }
  | { type: "SET_FILES"; files: UploadedFile[] }
  | { type: "SET_ERROR"; field: string; message: string }
  | { type: "CLEAR_ERROR"; field: string };

const INITIAL_STATE: FormState = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  contactMethod: "zalo",
  projectTitle: "",
  description: "",
  category: "",
  files: [],
  timeline: "standard",
  errors: {},
};

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_CONTACT_METHOD":
      return { ...state, contactMethod: action.value };
    case "SET_TIMELINE":
      return { ...state, timeline: action.value };
    case "SET_FILES":
      return { ...state, files: action.files };
    case "SET_ERROR":
      return { ...state, errors: { ...state.errors, [action.field]: action.message } };
    case "CLEAR_ERROR": {
      const { [action.field]: _, ...rest } = state.errors;
      return { ...state, errors: rest };
    }
    default:
      return state;
  }
}

// --- Constants ---

const STEPS = [
  { label: "Thông tin", number: 1 },
  { label: "Chi tiết", number: 2 },
  { label: "Xác nhận", number: 3 },
];

const CATEGORIES = [
  { value: "small_joys", label: "Niềm Vui Nhỏ Bé (Phụ kiện)" },
  { value: "peaceful_corner", label: "Góc An Yên (Decor tâm linh)" },
  { value: "speed_passion", label: "Đam Mê Tốc Độ (Phụ kiện xe)" },
  { value: "other", label: "Khác..." },
];

const TIMELINES = [
  { value: "urgent" as const, label: "Gấp (1-3 ngày)", note: "+50%" },
  { value: "standard" as const, label: "Tiêu chuẩn (1 tuần)", note: "" },
  { value: "flexible" as const, label: "Linh hoạt (2+ tuần)", note: "" },
];

const CONTACT_METHODS = [
  { value: "zalo" as const, label: "Zalo" },
  { value: "phone" as const, label: "Điện thoại" },
  { value: "email" as const, label: "Email" },
];

// --- Validation ---

function validateStep1(state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (state.customerName.trim().length < 2) {
    errors.customerName = "Tên phải có ít nhất 2 ký tự";
  }
  if (!/^(0|\+84)\d{9}$/.test(state.customerPhone.replace(/\s/g, ""))) {
    errors.customerPhone = "Số điện thoại không hợp lệ";
  }
  if (state.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.customerEmail)) {
    errors.customerEmail = "Email không hợp lệ";
  }
  return errors;
}

function validateStep2(state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!state.projectTitle.trim()) {
    errors.projectTitle = "Vui lòng nhập tên dự án";
  }
  if (state.description.trim().length < 10) {
    errors.description = "Mô tả phải có ít nhất 10 ký tự";
  }
  if (!state.category) {
    errors.category = "Vui lòng chọn danh mục";
  }
  return errors;
}

// ───────────────────────────────────────────────────────────
// Page Component
// ───────────────────────────────────────────────────────────

export default function CustomLabPage() {
  const [step, setStep] = useState(1);
  const [state, dispatch] = useReducer(formReducer, INITIAL_STATE);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [jobResponse, setJobResponse] = useState<CustomJobResponse | null>(null);

  const setField = useCallback(
    (field: string, value: string) => {
      dispatch({ type: "SET_FIELD", field, value });
      dispatch({ type: "CLEAR_ERROR", field });
    },
    []
  );

  const nextStep = useCallback(() => {
    // Validate current step
    const errors = step === 1 ? validateStep1(state) : validateStep2(state);
    if (Object.keys(errors).length > 0) {
      for (const [field, msg] of Object.entries(errors)) {
        dispatch({ type: "SET_ERROR", field, message: msg });
      }
      return;
    }
    setStep((s) => Math.min(s + 1, 3));
  }, [step, state]);

  const prevStep = useCallback(() => {
    setStep((s) => Math.max(s - 1, 1));
  }, []);

  const handleSubmit = useCallback(async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await submitCustomJob(
        {
          customer_name: state.customerName,
          customer_phone: state.customerPhone,
          customer_email: state.customerEmail || undefined,
          project_title: state.projectTitle || undefined,
          description: state.description,
          category: state.category || undefined,
          timeline: state.timeline,
          contact_method: state.contactMethod,
        },
        state.files.map((f) => f.file)
      );
      setJobResponse(response);
      setIsSubmitted(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Có lỗi xảy ra. Vui lòng thử lại.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [state]);

  return (
    <>
      <Header />

      <main className="min-h-screen pt-[72px]" style={{ background: "var(--color-cloud)" }}>
        {/* Hero banner */}
        <section
          className="flex flex-col items-center justify-center px-6 py-20 text-center"
          style={{ background: "linear-gradient(180deg, #0A1F44 0%, #1E3A5F 100%)" }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl font-bold text-white md:text-5xl"
            style={{ letterSpacing: "-0.01em" }}
          >
            Biến Ý Tưởng Thành Hiện Thực
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-4 max-w-md text-base"
            style={{ color: "var(--color-light)", fontFamily: "var(--font-body)" }}
          >
            Thiết kế 3D độc nhất dành riêng cho bạn
          </motion.p>

          {/* 3-step process overview */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex items-center gap-6 text-sm text-white/70"
          >
            {["1. Mô tả ý tưởng", "2. Chúng tôi thiết kế", "3. In 3D & Giao hàng"].map(
              (text, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3 w-3 opacity-40">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  )}
                  {text}
                </span>
              )
            )}
          </motion.div>
        </section>

        {/* Form container */}
        <div className="mx-auto max-w-2xl px-6 py-12">
          {/* Progress indicator — spec §7.2 */}
          {!isSubmitted && (
            <div className="mb-12 flex items-center justify-center">
              {STEPS.map((s, i) => (
                <div key={s.number} className="flex items-center">
                  {/* Step circle */}
                  <div className="flex flex-col items-center">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300"
                      style={{
                        background:
                          step > s.number
                            ? "var(--color-sunrise-500)"
                            : step === s.number
                              ? "var(--color-sunrise-500)"
                              : "var(--color-light)",
                        color: step >= s.number ? "#fff" : "var(--color-gray)",
                      }}
                    >
                      {step > s.number ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-5 w-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      ) : (
                        s.number
                      )}
                    </div>
                    <span
                      className="mt-2 text-xs font-medium"
                      style={{
                        color: step >= s.number ? "var(--color-charcoal)" : "var(--color-silver)",
                      }}
                    >
                      {s.label}
                    </span>
                  </div>

                  {/* Connector line */}
                  {i < STEPS.length - 1 && (
                    <div
                      className="mx-4 h-0.5 w-16 transition-all duration-400"
                      style={{
                        background:
                          step > s.number ? "var(--color-sunrise-500)" : "var(--color-light)",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Form steps with fade transitions */}
          <AnimatePresence mode="wait">
            {isSubmitted && jobResponse ? (
              <SuccessMessage key="success" jobResponse={jobResponse} />
            ) : step === 1 ? (
              <Step1
                key="step1"
                state={state}
                setField={setField}
                dispatch={dispatch}
                onNext={nextStep}
              />
            ) : step === 2 ? (
              <Step2
                key="step2"
                state={state}
                setField={setField}
                dispatch={dispatch}
                onNext={nextStep}
                onPrev={prevStep}
              />
            ) : (
              <Step3
                key="step3"
                state={state}
                onPrev={prevStep}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                submitError={submitError}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}

// ───────────────────────────────────────────────────────────
// Step 1: Contact Information — spec §7.2 Step 1
// ───────────────────────────────────────────────────────────

function Step1({
  state,
  setField,
  dispatch,
  onNext,
}: {
  state: FormState;
  setField: (field: string, value: string) => void;
  dispatch: React.Dispatch<FormAction>;
  onNext: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* Section header — workspace aesthetic */}
      <div
        className="mb-8 rounded-t-xl border-b px-6 py-4"
        style={{
          background: "var(--color-ocean-900)",
          borderColor: "var(--color-ocean-700)",
          borderTopLeftRadius: "var(--radius-md)",
          borderTopRightRadius: "var(--radius-md)",
        }}
      >
        <h2 className="text-lg font-semibold text-white">Thông Tin Liên Hệ</h2>
        <p className="mt-1 text-xs" style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}>
          STEP 01 / 03
        </p>
      </div>

      <div
        className="space-y-6 rounded-b-xl border border-t-0 p-6"
        style={{ borderColor: "var(--color-light)", background: "#fff" }}
      >
        {/* Name */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Họ và tên <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            className={`input-field ${state.errors.customerName ? "error" : ""}`}
            value={state.customerName}
            onChange={(e) => setField("customerName", e.target.value)}
            placeholder="Nguyễn Văn A"
          />
          {state.errors.customerName && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {state.errors.customerName}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Số điện thoại <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            className={`input-field ${state.errors.customerPhone ? "error" : ""}`}
            value={state.customerPhone}
            onChange={(e) => setField("customerPhone", e.target.value)}
            placeholder="0349 351 326"
            inputMode="tel"
          />
          {state.errors.customerPhone && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {state.errors.customerPhone}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Email <span className="text-xs font-normal" style={{ color: "var(--color-silver)" }}>(Tùy chọn)</span>
          </label>
          <input
            className={`input-field ${state.errors.customerEmail ? "error" : ""}`}
            value={state.customerEmail}
            onChange={(e) => setField("customerEmail", e.target.value)}
            placeholder="email@example.com"
            inputMode="email"
          />
          {state.errors.customerEmail && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {state.errors.customerEmail}
            </p>
          )}
        </div>

        {/* Preferred contact method — radio chips */}
        <div>
          <label className="mb-3 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Liên hệ qua
          </label>
          <div className="flex gap-3">
            {CONTACT_METHODS.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => dispatch({ type: "SET_CONTACT_METHOD", value: m.value })}
                className="rounded-full px-5 py-2 text-sm font-medium transition-all duration-200"
                style={{
                  border: `2px solid ${state.contactMethod === m.value ? "var(--color-sunrise-500)" : "#E2E8F0"}`,
                  background: state.contactMethod === m.value ? "rgba(255, 107, 53, 0.1)" : "transparent",
                  color: state.contactMethod === m.value ? "var(--color-sunrise-500)" : "var(--color-slate)",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Next button */}
        <button type="button" className="btn-primary w-full" onClick={onNext}>
          Tiếp tục →
        </button>
      </div>
    </motion.div>
  );
}

// ───────────────────────────────────────────────────────────
// Step 2: Project Details — spec §7.2 Step 2
// ───────────────────────────────────────────────────────────

function Step2({
  state,
  setField,
  dispatch,
  onNext,
  onPrev,
}: {
  state: FormState;
  setField: (field: string, value: string) => void;
  dispatch: React.Dispatch<FormAction>;
  onNext: () => void;
  onPrev: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* Section header */}
      <div
        className="mb-8 rounded-t-xl border-b px-6 py-4"
        style={{
          background: "var(--color-ocean-900)",
          borderColor: "var(--color-ocean-700)",
          borderTopLeftRadius: "var(--radius-md)",
          borderTopRightRadius: "var(--radius-md)",
        }}
      >
        <h2 className="text-lg font-semibold text-white">Chi Tiết Dự Án</h2>
        <p className="mt-1 text-xs" style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}>
          STEP 02 / 03
        </p>
      </div>

      <div
        className="space-y-6 rounded-b-xl border border-t-0 p-6"
        style={{ borderColor: "var(--color-light)", background: "#fff" }}
      >
        {/* Project title */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Tên dự án <span className="text-[var(--color-error)]">*</span>
          </label>
          <input
            className={`input-field ${state.errors.projectTitle ? "error" : ""}`}
            value={state.projectTitle}
            onChange={(e) => setField("projectTitle", e.target.value)}
            placeholder="VD: Móc khóa logo công ty, Đồ decor Ganesha..."
          />
          {state.errors.projectTitle && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {state.errors.projectTitle}
            </p>
          )}
        </div>

        {/* Description with character count */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Mô tả chi tiết <span className="text-[var(--color-error)]">*</span>
          </label>
          <textarea
            className={`textarea-field ${state.errors.description ? "error" : ""}`}
            value={state.description}
            onChange={(e) => {
              if (e.target.value.length <= 1000) {
                setField("description", e.target.value);
              }
            }}
            placeholder="Hãy mô tả chi tiết ý tưởng của bạn: kích thước, màu sắc, chất liệu, công dụng..."
            rows={5}
          />
          <div className="mt-1 flex justify-between text-xs">
            {state.errors.description ? (
              <p style={{ color: "var(--color-error)" }}>{state.errors.description}</p>
            ) : (
              <span />
            )}
            <span style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}>
              {state.description.length}/1000
            </span>
          </div>
        </div>

        {/* Category dropdown */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Danh mục sản phẩm <span className="text-[var(--color-error)]">*</span>
          </label>
          <select
            className={`input-field ${state.errors.category ? "error" : ""}`}
            value={state.category}
            onChange={(e) => setField("category", e.target.value)}
            style={{ appearance: "none", cursor: "pointer" }}
          >
            <option value="">Chọn danh mục</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          {state.errors.category && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {state.errors.category}
            </p>
          )}
        </div>

        {/* File upload */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Ảnh tham khảo
          </label>
          <FileUploadZone
            files={state.files}
            onFilesChange={(files) => dispatch({ type: "SET_FILES", files })}
          />
        </div>

        {/* Timeline — radio chips */}
        <div>
          <label className="mb-3 block text-sm font-medium" style={{ color: "var(--color-slate)" }}>
            Thời gian mong muốn
          </label>
          <div className="flex flex-wrap gap-3">
            {TIMELINES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => dispatch({ type: "SET_TIMELINE", value: t.value })}
                className="rounded-full px-5 py-2 text-sm font-medium transition-all duration-200"
                style={{
                  border: `2px solid ${state.timeline === t.value ? "var(--color-sunrise-500)" : "#E2E8F0"}`,
                  background: state.timeline === t.value ? "rgba(255, 107, 53, 0.1)" : "transparent",
                  color: state.timeline === t.value ? "var(--color-sunrise-500)" : "var(--color-slate)",
                }}
              >
                {t.label}
                {t.note && (
                  <span className="ml-1 text-xs" style={{ color: "var(--color-error)" }}>
                    {t.note}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-4">
          <button type="button" className="btn-ghost flex-1" onClick={onPrev}>
            ← Quay lại
          </button>
          <button type="button" className="btn-primary flex-1" onClick={onNext}>
            Tiếp tục →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ───────────────────────────────────────────────────────────
// Step 3: Review & Confirm — spec §7.2 Step 3
// ───────────────────────────────────────────────────────────

function Step3({
  state,
  onPrev,
  onSubmit,
  isSubmitting,
  submitError,
}: {
  state: FormState;
  onPrev: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}) {
  const [agreed, setAgreed] = useState(false);

  const timelineLabel =
    TIMELINES.find((t) => t.value === state.timeline)?.label ?? state.timeline;
  const categoryLabel =
    CATEGORIES.find((c) => c.value === state.category)?.label ?? state.category;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* Section header */}
      <div
        className="mb-8 rounded-t-xl border-b px-6 py-4"
        style={{
          background: "var(--color-ocean-900)",
          borderColor: "var(--color-ocean-700)",
          borderTopLeftRadius: "var(--radius-md)",
          borderTopRightRadius: "var(--radius-md)",
        }}
      >
        <h2 className="text-lg font-semibold text-white">Xác Nhận Thông Tin</h2>
        <p className="mt-1 text-xs" style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}>
          STEP 03 / 03
        </p>
      </div>

      <div
        className="space-y-6 rounded-b-xl border border-t-0 p-6"
        style={{ borderColor: "var(--color-light)", background: "#fff" }}
      >
        {/* Contact summary */}
        <div
          className="rounded-lg p-5"
          style={{ background: "var(--color-cloud)", border: "1px solid var(--color-light)" }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--color-charcoal)" }}>
              📋 Thông tin liên hệ
            </h3>
            <button
              type="button"
              className="text-xs font-medium"
              style={{ color: "var(--color-sunrise-500)" }}
              onClick={onPrev}
            >
              Chỉnh sửa
            </button>
          </div>
          <div className="space-y-1 text-sm" style={{ color: "var(--color-slate)" }}>
            <p>
              <span className="font-medium">Tên:</span> {state.customerName}
            </p>
            <p>
              <span className="font-medium">SĐT:</span> {state.customerPhone}
            </p>
            {state.customerEmail && (
              <p>
                <span className="font-medium">Email:</span> {state.customerEmail}
              </p>
            )}
            <p>
              <span className="font-medium">Liên hệ qua:</span>{" "}
              {state.contactMethod === "zalo" ? "Zalo" : state.contactMethod === "phone" ? "Điện thoại" : "Email"}
            </p>
          </div>
        </div>

        {/* Project summary */}
        <div
          className="rounded-lg p-5"
          style={{ background: "var(--color-cloud)", border: "1px solid var(--color-light)" }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--color-charcoal)" }}>
              📝 Chi tiết dự án
            </h3>
          </div>
          <div className="space-y-1 text-sm" style={{ color: "var(--color-slate)" }}>
            <p>
              <span className="font-medium">Tên dự án:</span> {state.projectTitle}
            </p>
            <p>
              <span className="font-medium">Danh mục:</span> {categoryLabel}
            </p>
            <p>
              <span className="font-medium">Thời gian:</span> {timelineLabel}
            </p>
            {state.files.length > 0 && (
              <p>
                <span className="font-medium">Ảnh đính kèm:</span> {state.files.length} tệp
              </p>
            )}
            {state.description && (
              <p className="mt-2 text-xs italic" style={{ color: "var(--color-gray)" }}>
                &ldquo;{state.description.slice(0, 120)}
                {state.description.length > 120 ? "..." : ""}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Terms checkbox */}
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded accent-[var(--color-sunrise-500)]"
          />
          <span className="text-sm" style={{ color: "var(--color-slate)" }}>
            Tôi đồng ý với{" "}
            <span className="font-medium underline" style={{ color: "var(--color-sunrise-500)" }}>
              Điều khoản dịch vụ
            </span>{" "}
            của Big Kid Store
          </span>
        </label>

        {/* Inline error message from API */}
        {submitError && (
          <div
            className="rounded-lg px-4 py-3 text-sm"
            style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "var(--color-error)",
            }}
          >
            ⚠️ {submitError}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex gap-4">
          <button type="button" className="btn-ghost flex-1" onClick={onPrev} disabled={isSubmitting}>
            ← Quay lại
          </button>
          <button
            type="button"
            className="btn-primary flex-1"
            disabled={!agreed || isSubmitting}
            onClick={onSubmit}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="spinner" style={{ width: 16, height: 16 }} />
                Đang gửi...
              </span>
            ) : (
              "Gửi yêu cầu"
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ───────────────────────────────────────────────────────────
// Success Message — spec §7.3
// ───────────────────────────────────────────────────────────

function SuccessMessage({ jobResponse }: { jobResponse: CustomJobResponse }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center rounded-xl p-10 text-center"
      style={{
        background: "#fff",
        border: "1px solid var(--color-light)",
        boxShadow: "var(--shadow-lg)",
      }}
    >
      {/* Animated checkmark */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full"
        style={{ background: "var(--color-success)" }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="white" className="h-10 w-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </motion.div>

      <h2 className="text-2xl font-bold" style={{ color: "var(--color-charcoal)" }}>
        Yêu Cầu Đã Được Gửi!
      </h2>

      {/* Display job ID from API response */}
      <p
        className="mt-2 text-xs"
        style={{ color: "var(--color-silver)", fontFamily: "var(--font-mono)" }}
      >
        MÃ YÊU CẦU: {jobResponse.id.slice(0, 8).toUpperCase()}
      </p>

      <p className="mt-3 text-sm" style={{ color: "var(--color-gray)", fontFamily: "var(--font-body)" }}>
        {jobResponse.message}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a
          href={jobResponse.zalo_redirect_url ?? "https://zalo.me/0349351326"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Nhắn tin qua Zalo ngay
        </a>
        <a href="/" className="btn-ghost">
          Về trang chủ
        </a>
      </div>
    </motion.div>
  );
}
