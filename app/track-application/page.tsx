"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Badge } from "../../components/ui/badge"
import { Search, Calendar, CheckCircle, Clock, XCircle, User, MapPin, Dog } from "lucide-react"
import { toast } from "sonner"

interface Application {
  id: string
  status: string
  submittedAt: string
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  dogName?: string
  dogBreed?: string
  dogAge?: number | string
}

export default function TrackApplication() {
  const [applicationId, setApplicationId] = useState("")
  const [application, setApplication] = useState<Application | null>(null)
  const [isSearched, setIsSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending payment":
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
      case "payment complete":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending payment":
        return <Clock className="w-4 h-4" />
      case "payment complete":
        return <CheckCircle className="w-4 h-4" />
      case "processing":
        return <Clock className="w-4 h-4" />
      case "completed":
        return <CheckCircle className="w-4 h-4" />
      case "rejected":
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return "Invalid date"
    }
  }

  const searchApplication = () => {
    if (!applicationId.trim()) {
      toast.error("Please enter an application ID")
      return
    }

    setIsLoading(true)
    setIsSearched(true)

    setTimeout(() => {
      if (isClient) {
        try {
          const storedApplications = localStorage.getItem("applications")
          if (storedApplications) {
            const applications: Application[] = JSON.parse(storedApplications)
            const foundApplication = applications.find((app) => app.id === applicationId.trim())

            if (foundApplication) {
              setApplication(foundApplication)
              toast.success("Application found!")
            } else {
              setApplication(null)
              toast.error("Application not found")
            }
          } else {
            setApplication(null)
            toast.error("No applications found")
          }
        } catch (error) {
          console.error("[v0] Error reading from localStorage:", error)
          setApplication(null)
          toast.error("Error loading application data")
        }
      }
      setIsLoading(false)
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      searchApplication()
    }
  }

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Track Your Application</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Enter your application ID to check the current status and details of your submission.
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-8 shadow-lg border-0 bg-white dark:bg-gray-800">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl text-gray-900 dark:text-white">Find Your Application</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Enter your unique application ID below
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="e.g., APP-1234567890-ABC123"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-center text-lg py-3 border-2 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                disabled={isLoading}
              />
            </div>
            <Button
              onClick={searchApplication}
              disabled={isLoading || !applicationId.trim()}
              className="w-full py-3 text-lg"
              size="lg"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Track Application
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        {isSearched && (
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Search Results</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-300">Searching for your application...</p>
                </div>
              ) : application ? (
                <div className="space-y-6">
                  {/* Application Found */}
                  <div className="border border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Dog Licensing Application
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                          Application ID: <span className="font-mono font-medium">{application.id}</span>
                        </p>
                      </div>
                      <Badge className={`${getStatusColor(application.status)} flex items-center gap-1`}>
                        {getStatusIcon(application.status)}
                        {application.status.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4" />
                        <span>Submitted: {formatDate(application.submittedAt)}</span>
                      </div>
                    </div>

                    {/* Applicant Details */}
                    <div className="mt-6 pt-6 border-t border-green-200 dark:border-green-700 space-y-4">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Applicant Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Name:</span>
                          <span className="ml-2 text-gray-900 dark:text-white font-medium">
                            {application.firstName} {application.lastName}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Email:</span>
                          <span className="ml-2 text-gray-900 dark:text-white font-medium">{application.email}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Phone:</span>
                          <span className="ml-2 text-gray-900 dark:text-white font-medium">{application.phone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Address Details */}
                    {application.address && (
                      <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                          <MapPin className="w-4 h-4" />
                          Address
                        </h4>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {application.address}
                          <br />
                          {application.city}, {application.state} {application.zipCode}
                        </p>
                      </div>
                    )}

                    {/* Dog Details */}
                    {application.dogName && (
                      <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                          <Dog className="w-4 h-4" />
                          Dog Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Name:</span>
                            <span className="ml-2 text-gray-900 dark:text-white font-medium">
                              {application.dogName}
                            </span>
                          </div>
                          {application.dogBreed && (
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Breed:</span>
                              <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                {application.dogBreed}
                              </span>
                            </div>
                          )}
                          {application.dogAge && (
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Age:</span>
                              <span className="ml-2 text-gray-900 dark:text-white font-medium">
                                {application.dogAge} years
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Status Timeline */}
                    <div className="mt-6 pt-6 border-t border-green-200 dark:border-green-700">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Application Timeline</h4>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900 dark:text-white font-medium">Application submitted</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(application.submittedAt)}
                            </p>
                          </div>
                        </div>
                        {application.status.toLowerCase() !== "pending payment" && (
                          <div className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-900 dark:text-white font-medium">Payment received</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Processing your application</p>
                            </div>
                          </div>
                        )}
                        {application.status.toLowerCase() === "completed" && (
                          <div className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                            <div className="flex-1">
                              <p className="text-sm text-gray-900 dark:text-white font-medium">Application approved</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Your dog license has been issued
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Application Not Found</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    We couldn't find an application with the ID "{applicationId}".
                  </p>
                  <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                    <p>Please check:</p>
                    <ul className="list-disc list-inside space-y-1 max-w-md mx-auto text-left">
                      <li>The application ID is correct</li>
                      <li>The application was submitted on this device</li>
                      <li>Your browser's local storage hasn't been cleared</li>
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        {!isSearched && (
          <Card className="mt-8 shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
              <p>• Application IDs are generated when you submit a new application</p>
              <p>• Make sure you're using the same browser and device where you submitted your application</p>
              <p>• If you can't find your application ID, try creating a new application</p>
              <p>• Contact Franklin County PA support if you continue to experience issues</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
