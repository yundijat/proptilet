import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  DollarSign, 
  AlertTriangle, 
  Clock, 
  CreditCard,
  Activity,
  TrendingUp,
  Home,
  UserPlus,
  Settings
} from "lucide-react";

export function Dashboard() {
  const stats = useQuery(api.dashboard.getStats);
  const recentActivity = useQuery(api.dashboard.getRecentActivity);
  const renewalReminders = useQuery(api.leases.getRenewalReminders, { daysAhead: 30 });
  const convexUrl = (import.meta as any).env.VITE_CONVEX_URL as string | undefined;
  const properties = useQuery(api.properties.list, { includeArchived: false });

  const [exportStatus, setExportStatus] = useState<string>("all");
  const [exportPropertyId, setExportPropertyId] = useState<string>("");
  const [exportYear, setExportYear] = useState<number>(new Date().getFullYear());

  if (stats === undefined || recentActivity === undefined) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              Total properties managed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.occupancyRate}%</div>
            <p className="text-xs text-muted-foreground">
              Current occupancy rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{stats.thisMonthRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Revenue this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.overduePayments}</div>
            <p className="text-xs text-muted-foreground">
              Payments requiring attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest updates from your properties
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No recent activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        activity.type === "payment" 
                          ? "bg-green-100 text-green-600" 
                          : "bg-blue-100 text-blue-600"
                      }`}>
                        {activity.type === "payment" ? (
                          <DollarSign className="h-4 w-4" />
                        ) : (
                          <Activity className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                        <span>{activity.property}</span>
                        {activity.unit && <span>• Unit {activity.unit}</span>}
                        {activity.amount && <span>• ₦{activity.amount.toLocaleString()}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(activity.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Renewals & Exports */}
        <div className="grid grid-cols-1 gap-8">
          {/* Renewal reminders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Lease Renewals (next 30 days)
              </CardTitle>
              <CardDescription>Leases approaching end date</CardDescription>
            </CardHeader>
            <CardContent>
              {!renewalReminders || renewalReminders.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No upcoming renewals</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {renewalReminders.map((r) => (
                    <div key={r.leaseId} className="flex items-center justify-between text-sm">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{r.tenantName}</p>
                        <p className="text-muted-foreground truncate">{r.property}{r.unit ? ` • Unit ${r.unit}` : ""}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{new Date(r.endDate).toLocaleDateString()}</Badge>
                        {r.hasReminderSent ? (
                          <Badge variant="secondary">Notified</Badge>
                        ) : (
                          <Badge variant="outline">Not sent</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Exports */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Data Exports
              </CardTitle>
              <CardDescription>Download CSV reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Status</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={exportStatus}
                      onChange={(e) => setExportStatus(e.target.value)}
                    >
                      <option value="all">All</option>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Property</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={exportPropertyId}
                      onChange={(e) => setExportPropertyId(e.target.value)}
                    >
                      <option value="">All properties</option>
                      {properties && properties.map((p) => (
                        <option key={String(p._id)} value={String(p._id)}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Year</label>
                    <input
                      type="number"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={exportYear}
                      onChange={(e) => setExportYear(Number(e.target.value) || new Date().getFullYear())}
                      min={2000}
                      max={2100}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={
                      (convexUrl ? `${convexUrl}` : "") +
                      `/export/payments.csv` +
                      `${exportStatus !== "all" ? `?status=${encodeURIComponent(exportStatus)}` : ""}` +
                      `${exportPropertyId ? `${exportStatus !== "all" ? "&" : "?"}propertyId=${encodeURIComponent(exportPropertyId)}` : ""}`
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button variant="outline">Export Payments CSV</Button>
                  </a>
                  <a
                    href={
                      (convexUrl ? `${convexUrl}` : "") +
                      `/export/revenue.csv?year=${encodeURIComponent(exportYear)}` +
                      `${exportPropertyId ? `&propertyId=${encodeURIComponent(exportPropertyId)}` : ""}`
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button variant="outline">Export Revenue CSV</Button>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks to manage your properties
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-6 justify-start">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Home className="h-5 w-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Add Property</p>
                  <p className="text-sm text-muted-foreground">Create a new property</p>
                </div>
              </div>
            </Button>
            
            <Button variant="outline" className="h-auto p-6 justify-start">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <UserPlus className="h-5 w-5 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Add Tenant</p>
                  <p className="text-sm text-muted-foreground">Register a new tenant</p>
                </div>
              </div>
            </Button>
            
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
