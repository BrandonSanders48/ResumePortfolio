"use client";

import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileArrowDown } from "@fortawesome/free-solid-svg-icons";
import ResumeDownloadModal from "@/components/ResumeDownloadModal";

export default function ResumeDownloadButton() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button ref={trigger} onClick={() => setOpen(true)} aria-haspopup="dialog" className="btn-primary">
        <FontAwesomeIcon icon={faFileArrowDown} className="text-xs" /> Download Resume
      </button>
      {open && <ResumeDownloadModal onClose={() => {
        setOpen(false);
        trigger.current?.focus();
      }} />}
    </>
  );
}
