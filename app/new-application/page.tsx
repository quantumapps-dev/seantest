"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { ArrowLeft, ArrowRight, CheckCircle, Upload } from "lucide-react"

const formSchema = z.object({
  // Personal Information
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .regex(/^[\d\s\-$$$$]+$/, "Please enter a valid phone number")
    .min(10, "Phone number must be at least 10 digits"),

  // Address Information
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z
    .string()
    .length(2, "State must be a 2-character code")
    .regex(/^[A-Z]{2}$/, "State must be uppercase letters"),
  zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, "ZIP code must be 5 or 9 digits"),

  // Dog Information (optional fields)
  dogName: z.string().optional(),
  dogBreed: z.string().optional(),
  dogAge: z.coerce.number().positive("Age must be a positive number").optional().or(z.literal("")),
  vetInfo: z.string().optional(),
  rabiesVaccination: z.any().optional(),
})

type FormData = z.infer<typeof formSchema>

const STEPS = [
  { id: 1, title: "Personal Information", description: "Your contact details" },
  { id: 2, title: "Address", description: "Your residential address" },
  { id: 3, title: "Dog Information", description: "Details about your dog" },
  { id: 4, title: "Payment", description: "Complete your payment" },
]

export default function NewApplication() {
  const [currentStep, setCurrentStep] = useState(1)
  const [applicationId, setApplicationId] = useState<string>("")
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    // Generate or retrieve application ID
    const storedId = typeof window !== "undefined" ? localStorage.getItem("currentApplicationId") : null
    if (storedId) {
      setApplicationId(storedId)
    } else {
      const newId = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      setApplicationId(newId)
      if (typeof window !== "undefined") {
        localStorage.setItem("currentApplicationId", newId)
      }
    }
  }, [])

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      dogName: "",
      dogBreed: "",
      dogAge: "" as any,
      vetInfo: "",
    },
    mode: "onChange",
  })

  useEffect(() => {
    if (isClient && applicationId) {
      const savedData = localStorage.getItem(`application-${applicationId}`)
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData)
          form.reset(parsedData)
          toast.info("Previous application data loaded")
        } catch (error) {
          console.error("[v0] Error loading saved data:", error)
        }
      }
    }
  }, [isClient, applicationId, form])

  useEffect(() => {
    if (isClient && applicationId) {
      const subscription = form.watch((value) => {
        localStorage.setItem(`application-${applicationId}`, JSON.stringify(value))
      })
      return () => subscription.unsubscribe()
    }
  }, [form, isClient, applicationId])

  const validateStep = async (step: number): Promise<boolean> => {
    let fieldsToValidate: (keyof FormData)[] = []

    switch (step) {
      case 1:
        fieldsToValidate = ["firstName", "lastName", "email", "phone"]
        break
      case 2:
        fieldsToValidate = ["address", "city", "state", "zipCode"]
        break
      case 3:
        // Dog information is optional, so we don't validate
        return true
      default:
        return true
    }

    const result = await form.trigger(fieldsToValidate)
    return result
  }

  const handleNext = async () => {
    const isValid = await validateStep(currentStep)
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length))
      toast.success(`Step ${currentStep} completed`)
    } else {
      toast.error("Please fix the errors before continuing")
    }
  }

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const onSubmit = (data: FormData) => {
    console.log("[v0] Form submitted:", data)

    // Save final application to localStorage
    if (isClient) {
      const applications = JSON.parse(localStorage.getItem("applications") || "[]")
      applications.push({
        id: applicationId,
        ...data,
        status: "Pending Payment",
        submittedAt: new Date().toISOString(),
      })
      localStorage.setItem("applications", JSON.stringify(applications))
    }

    toast.success("Application submitted successfully!")
    setCurrentStep(4) // Move to payment step
  }

  const handlePayment = () => {
    if (isClient) {
      // Update application status
      const applications = JSON.parse(localStorage.getItem("applications") || "[]")
      const updatedApplications = applications.map((app: any) =>
        app.id === applicationId ? { ...app, status: "Payment Complete" } : app,
      )
      localStorage.setItem("applications", JSON.stringify(updatedApplications))

      // Clear current application ID
      localStorage.removeItem("currentApplicationId")
      localStorage.removeItem(`application-${applicationId}`)
    }

    toast.success("Payment processed successfully!")
    setTimeout(() => {
      window.location.href = "/track-application"
    }, 2000)
  }

  const progressPercentage = (currentStep / STEPS.length) * 100

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Dog Licensing Application</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Application ID: <span className="font-mono font-semibold">{applicationId}</span>
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {STEPS.map((step) => (
              <div
                key={step.id}
                className={`flex-1 text-center ${
                  step.id === currentStep
                    ? "text-blue-600 dark:text-blue-400 font-semibold"
                    : step.id < currentStep
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-400 dark:text-gray-600"
                }`}
              >
                <div className="text-sm font-medium">{step.title}</div>
              </div>
            ))}
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Form Card */}
        <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900 dark:text-white">{STEPS[currentStep - 1].title}</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              {STEPS[currentStep - 1].description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="John" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john.doe@example.com" {...field} />
                          </FormControl>
                          <FormDescription>We'll send your application confirmation to this email</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number *</FormLabel>
                          <FormControl>
                            <Input type="tel" placeholder="(555) 123-4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Step 2: Address Information */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street Address *</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Main Street" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City *</FormLabel>
                            <FormControl>
                              <Input placeholder="Chambersburg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>State *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="PA"
                                maxLength={2}
                                {...field}
                                onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="zipCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ZIP Code *</FormLabel>
                            <FormControl>
                              <Input placeholder="17201" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Dog Information */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        Dog information is optional. You can skip this step if you're not applying for dog licensing.
                      </p>
                    </div>

                    <FormField
                      control={form.control}
                      name="dogName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dog Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Max" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="dogBreed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dog Breed</FormLabel>
                            <FormControl>
                              <Input placeholder="Golden Retriever" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dogAge"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dog Age (years)</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="3" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="vetInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Veterinarian Contact Information</FormLabel>
                          <FormControl>
                            <Input placeholder="Dr. Smith - (555) 987-6543" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="rabiesVaccination"
                      render={({ field: { value, onChange, ...field } }) => (
                        <FormItem>
                          <FormLabel>Rabies Vaccination Certificate</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => onChange(e.target.files?.[0])}
                                {...field}
                              />
                              <Upload className="w-5 h-5 text-gray-400" />
                            </div>
                          </FormControl>
                          <FormDescription>Upload PDF or image file (optional)</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Step 4: Payment */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center">
                      <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Application Submitted Successfully!
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Your application ID is: <span className="font-mono font-bold">{applicationId}</span>
                      </p>
                    </div>

                    <Card className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-gray-900 dark:text-white">Payment Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-300">Dog Licensing Fee</span>
                          <span className="font-semibold text-gray-900 dark:text-white">$15.00</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-300">Processing Fee</span>
                          <span className="font-semibold text-gray-900 dark:text-white">$2.50</span>
                        </div>
                        <div className="border-t border-gray-300 dark:border-gray-600 pt-4">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">$17.50</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This is a demo payment system. In production, this would integrate with Franklin County PA's
                        payment processor.
                      </p>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                  {currentStep > 1 && currentStep < 4 && (
                    <Button type="button" variant="outline" onClick={handlePrevious}>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>
                  )}

                  {currentStep < 3 && (
                    <Button type="button" onClick={handleNext} className="ml-auto">
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}

                  {currentStep === 3 && (
                    <Button type="submit" className="ml-auto">
                      Submit Application
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}

                  {currentStep === 4 && (
                    <Button type="button" onClick={handlePayment} className="ml-auto" size="lg">
                      Pay Now - $17.50
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
