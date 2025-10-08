// components/error-page.tsx
"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle, Home } from "lucide-react";

interface ErrorPageProps {
  message?: string; // Optional message prop with a default value for robustness
}

const ErrorPageComponent: React.FC<ErrorPageProps> = ({
  message = "We can't seem to find the page you're looking for.",
}) => {
  return (
    <div className="bg-muted/40 min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center shadow-lg animate-fade-in">
        <CardHeader>
          <div className="mx-auto bg-destructive/10 rounded-full p-4 w-fit">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="mt-4 text-3xl font-bold">
            Oops! Something Went Wrong
          </CardTitle>
          <CardDescription className="text-lg mt-2 text-muted-foreground">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg" className="w-full">
            <Link href="/">
              <Home className="mr-2 h-5 w-5" />
              Go Back Home
            </Link>
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-muted-foreground">
            If the problem persists, please contact support.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ErrorPageComponent;
