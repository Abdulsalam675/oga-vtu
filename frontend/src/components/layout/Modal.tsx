import { memo, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useDragControls,
  type PanInfo,
} from "framer-motion";

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  showDash?: boolean;
}

function Modal({ open, onClose, children, showDash = true }: ModalProps) {
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) return;

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [open]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 170 || info.velocity.y > 300) {
      onClose?.();
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            className="absolute inset-0 bg-gray-dark/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            className="relative z-10 w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-5 sm:rounded-3xl"
            style={{
              maxHeight: "calc(100dvh - env(safe-area-inset-top))",
              paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))",
            }}
            initial={{ y: "100%", opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.9 }}
            transition={{ type: "spring", damping: 26, stiffness: 330 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            dragTransition={{ bounceStiffness: 700, bounceDamping: 35 }}
            dragSnapToOrigin
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
          >
            {showDash && (
              <div
                className="mb-4 flex cursor-grab justify-center touch-none active:cursor-grabbing sm:hidden"
                onPointerDown={(event) => dragControls.start(event)}
              >
                <div className="h-1.5 w-10 rounded-full bg-gray-lighter" />
              </div>
            )}

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default memo(Modal);
