import { SignUp } from "@clerk/nextjs";
import Image from "next/image";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#f8f7f4] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex justify-center">
          <Image
            src="/logo.png"
            alt="Fluid Medical"
            width={220}
            height={80}
            className="object-contain"
            priority
          />
        </div>
        <SignUp />
      </div>
    </div>
  );
}
