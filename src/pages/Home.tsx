import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Menu, Home as HomeIcon, FileText, Settings, Clock,
  Play, CheckCircle, AlertCircle, Download,
  Database, RefreshCw, Filter, Calendar, Mail,
  ChevronRight, ChevronLeft, Eye, Trash2, Plus,
  Loader2, TrendingUp, BarChart, Users
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// TypeScript interfaces matching ACTUAL test response structures

// Internal Data Agent Response
interface InternalDataResult {
  data_extracted: boolean;
  source: string;
  records_count: number;
  excel_file_metadata: {
    filename: string;
    size_bytes: number;
    sheet_count: number;
  };
  extraction_details: {
    query_executed: string;
    execution_time_ms: number;
    connection_status: string;
  };
  raw_data_summary: string;
}

// Vendor Portal Agent Response
interface VendorPortalResult {
  data_extracted: boolean;
  vendor_portal: string;
  records_count: number;
  delinquency_data: {
    total_accounts: number;
    severity_breakdown: Array<{
      category: string;
      count: number;
    }>;
    date_range: {
      start: string;
      end: string;
    };
  };
  authentication_status: {
    logged_in: boolean;
    session_valid: boolean;
    credential_used: string;
  };
  extraction_summary: string;
}

// Data Transformation Agent Response
interface TransformationResult {
  transformation_complete: boolean;
  datasets_processed: number;
  operations_performed: {
    cleaning: {
      duplicates_removed: number;
      nulls_handled: number;
    };
    calculations: any[];
    merging: {
      sources_merged: number;
      records_matched: number;
    };
    filtering: {
      records_filtered: number;
      filters_applied: any[];
    };
    categorization: {
      tags_applied: number;
      categories: any[];
    };
  };
  output_summary: {
    total_records: number;
    columns: number;
    format: string;
    ready_for_delivery: boolean;
  };
  transformation_notes: string;
}

// Data Orchestration Manager Response
interface OrchestrationResult {
  orchestration_complete: boolean;
  workflow_steps: Array<{
    step: number;
    action: string;
    agent_delegated: string;
    status: string;
  }>;
  data_sources_pulled: {
    internal_systems: {
      status: string;
      records: number;
    };
    vendor_portals: {
      status: string;
      records: number;
    };
  };
  aggregated_data_summary: {
    total_records: number;
    sources_count: number;
    ready_for_transformation: boolean;
  };
  next_steps: string[];
  coordination_notes: string;
}

// Report Delivery Agent Response
interface DeliveryResult {
  delivery_complete: boolean;
  recipient: string;
  email_sent: boolean;
  message_id: string;
  subject: string;
  attachment_name: string;
  error_message?: string;
}

// Agent IDs from orchestrator
const AGENT_IDS = {
  INTERNAL_DATA: "6969287ea5272eccb326b1c1",
  VENDOR_PORTAL: "69692895a5272eccb326b1c8",
  DATA_TRANSFORMATION: "696928aaa5272eccb326b1cc",
  ORCHESTRATION_MANAGER: "696928c59ea90559bbf3d48e",
  REPORT_DELIVERY: "696928f6a5272eccb326b230"
}

// Sample data for visualization
const SAMPLE_REPORTS = [
  { id: 1, date: '2025-01-14', status: 'Complete', recipient: 'CFO (cfo@rsa.com)', records: 1400, sources: 'Internal + Vendor' },
  { id: 2, date: '2025-01-13', status: 'Complete', recipient: 'CFO (cfo@rsa.com)', records: 1385, sources: 'Internal + Vendor' },
  { id: 3, date: '2025-01-12', status: 'Processing', recipient: 'CFO (cfo@rsa.com)', records: 0, sources: 'Internal + Vendor' },
  { id: 4, date: '2025-01-11', status: 'Error', recipient: 'CFO (cfo@rsa.com)', records: 0, sources: 'Internal' },
  { id: 5, date: '2025-01-10', status: 'Complete', recipient: 'Collections Manager', records: 1420, sources: 'Internal + Vendor' }
]

const SAMPLE_SOURCES = [
  { name: 'Banking Core API', type: 'internal', status: 'connected', lastSync: '2025-01-15 06:00' },
  { name: 'Vendor Portal A', type: 'vendor', status: 'connected', lastSync: '2025-01-15 06:01' },
  { name: 'Vendor Portal B', type: 'vendor', status: 'connected', lastSync: '2025-01-15 06:02' }
]

const SAMPLE_RECIPIENTS = [
  { email: 'cfo@rsa.com', name: 'CFO', active: true },
  { email: 'collections@rsa.com', name: 'Collections Manager', active: true }
]

// Inline components
function Sidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
    { id: 'builder', label: 'Report Builder', icon: FileText },
    { id: 'review', label: 'Review', icon: Eye },
    { id: 'config', label: 'Configuration', icon: Settings },
    { id: 'history', label: 'History', icon: Clock }
  ]

  return (
    <div className="w-64 bg-[#1a365d] text-white h-screen flex flex-col">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <BarChart className="w-6 h-6 text-[#38a169]" />
          <h1 className="text-lg font-bold">Collections Portal</h1>
        </div>
      </div>
      <nav className="flex-1 p-4">
        {navItems.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                activeTab === item.id
                  ? 'bg-[#38a169] text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-[#38a169] flex items-center justify-center">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-white/60">admin@rsa.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Header() {
  return (
    <div className="bg-white border-b border-gray-200 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1a365d]">Collections Data Aggregation</h2>
          <p className="text-sm text-gray-600 mt-1">Automated reporting & analytics platform</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-[#38a169] border-[#38a169]">
            <CheckCircle className="w-3 h-3 mr-1" />
            All Systems Connected
          </Badge>
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Next Run: Today 18:00
          </Button>
        </div>
      </div>
    </div>
  )
}

function DashboardView() {
  const [loading, setLoading] = useState(false)
  const [orchestrationResponse, setOrchestrationResponse] = useState<NormalizedAgentResponse | null>(null)

  const handleGenerateReport = async () => {
    setLoading(true)
    try {
      const result = await callAIAgent(
        "Generate collections report for January 2025 from all configured data sources",
        AGENT_IDS.ORCHESTRATION_MANAGER
      )
      setOrchestrationResponse(result.response)
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Next Scheduled Run</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#1a365d]">Today 18:00</p>
                <p className="text-xs text-gray-500 mt-1">Daily automated report</p>
              </div>
              <Clock className="w-8 h-8 text-[#38a169]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Last Successful Report</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#1a365d]">Jan 14, 2025</p>
                <p className="text-xs text-gray-500 mt-1">1,400 records processed</p>
              </div>
              <CheckCircle className="w-8 h-8 text-[#38a169]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#38a169]">Operational</p>
                <p className="text-xs text-gray-500 mt-1">All sources connected</p>
              </div>
              <Database className="w-8 h-8 text-[#38a169]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Generate */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Quick Actions</CardTitle>
          <CardDescription>Generate reports and manage workflows</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleGenerateReport}
            disabled={loading}
            className="bg-[#38a169] hover:bg-[#2f855a] text-white"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Generate Report Now
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Orchestration Response */}
      {orchestrationResponse && (
        <Card>
          <CardHeader>
            <CardTitle className="text-[#1a365d]">Report Generation Results</CardTitle>
          </CardHeader>
          <CardContent>
            {orchestrationResponse.status === 'success' && orchestrationResponse.result && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#38a169]" />
                  <span className="font-medium text-[#1a365d]">
                    {(orchestrationResponse.result as OrchestrationResult).orchestration_complete
                      ? 'Orchestration Complete'
                      : 'In Progress'}
                  </span>
                </div>

                {/* Workflow Steps */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-gray-700">Workflow Steps:</h4>
                  {(orchestrationResponse.result as OrchestrationResult).workflow_steps?.map((step) => (
                    <div key={step.step} className="flex items-start gap-3 pl-4 py-2 border-l-2 border-[#38a169]">
                      <div className="w-6 h-6 rounded-full bg-[#38a169] text-white flex items-center justify-center text-xs">
                        {step.step}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800">{step.action}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{step.agent_delegated}</Badge>
                          <Badge className={step.status === 'completed' ? 'bg-[#38a169]' : 'bg-gray-400'}>
                            {step.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Data Sources Summary */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Internal Systems</p>
                    <p className="text-xl font-bold text-[#1a365d]">
                      {(orchestrationResponse.result as OrchestrationResult).data_sources_pulled?.internal_systems?.records || 0}
                    </p>
                    <p className="text-xs text-gray-500">records</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Vendor Portals</p>
                    <p className="text-xl font-bold text-[#1a365d]">
                      {(orchestrationResponse.result as OrchestrationResult).data_sources_pulled?.vendor_portals?.records || 0}
                    </p>
                    <p className="text-xs text-gray-500">records</p>
                  </div>
                </div>

                {/* Next Steps */}
                {(orchestrationResponse.result as OrchestrationResult).next_steps && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">Next Steps:</h4>
                    <ul className="space-y-1">
                      {(orchestrationResponse.result as OrchestrationResult).next_steps.map((step, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 text-[#38a169] mt-0.5" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Coordination Notes */}
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    {(orchestrationResponse.result as OrchestrationResult).coordination_notes}
                  </p>
                </div>
              </div>
            )}

            {orchestrationResponse.status === 'error' && (
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <span>{orchestrationResponse.message || 'Error generating report'}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Recent Reports</CardTitle>
          <CardDescription>Last 10 generated reports</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#1a365d]">Date</TableHead>
                <TableHead className="text-[#1a365d]">Status</TableHead>
                <TableHead className="text-[#1a365d]">Records</TableHead>
                <TableHead className="text-[#1a365d]">Sources</TableHead>
                <TableHead className="text-[#1a365d]">Recipient</TableHead>
                <TableHead className="text-[#1a365d]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SAMPLE_REPORTS.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium text-gray-900">{report.date}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        report.status === 'Complete' ? 'bg-[#38a169]' :
                        report.status === 'Processing' ? 'bg-blue-500' :
                        'bg-red-500'
                      }
                    >
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-700">{report.records > 0 ? report.records.toLocaleString() : '-'}</TableCell>
                  <TableCell className="text-gray-700">{report.sources}</TableCell>
                  <TableCell className="text-gray-700">{report.recipient}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Schedule Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Schedule Overview</CardTitle>
          <CardDescription>Upcoming automated runs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[#38a169]" />
                <div>
                  <p className="font-medium text-gray-900">Daily Report</p>
                  <p className="text-sm text-gray-600">Every day at 6:00 AM</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[#38a169] border-[#38a169]">Active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ReportBuilderView() {
  const [selectedSources, setSelectedSources] = useState<string[]>(['internal', 'vendor'])
  const [transformationRules, setTransformationRules] = useState<string[]>(['clean', 'calculate', 'merge'])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Data Sources</CardTitle>
          <CardDescription>Select which sources to include in the report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={selectedSources.includes('internal')}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedSources([...selectedSources, 'internal'])
                  } else {
                    setSelectedSources(selectedSources.filter(s => s !== 'internal'))
                  }
                }}
              />
              <Label className="flex-1">
                <div className="font-medium text-gray-900">Internal Banking Core API</div>
                <div className="text-sm text-gray-600">Collections and transaction data</div>
              </Label>
              <Badge variant="outline" className="text-[#38a169] border-[#38a169]">Connected</Badge>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                checked={selectedSources.includes('vendor')}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedSources([...selectedSources, 'vendor'])
                  } else {
                    setSelectedSources(selectedSources.filter(s => s !== 'vendor'))
                  }
                }}
              />
              <Label className="flex-1">
                <div className="font-medium text-gray-900">Vendor Portals (A & B)</div>
                <div className="text-sm text-gray-600">Delinquency and collections data</div>
              </Label>
              <Badge variant="outline" className="text-[#38a169] border-[#38a169]">Connected</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Transformation Rules</CardTitle>
          <CardDescription>Configure data processing steps</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { id: 'clean', label: 'Data Cleaning', desc: 'Remove duplicates, handle null values' },
              { id: 'calculate', label: 'Calculations', desc: 'Apply formulas and aggregations' },
              { id: 'merge', label: 'Data Merging', desc: 'Combine sources by merge keys' },
              { id: 'filter', label: 'Filtering', desc: 'Apply filters to focus on relevant data' },
              { id: 'categorize', label: 'Categorization', desc: 'Tag and categorize records' }
            ].map((rule) => (
              <div key={rule.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                <Checkbox
                  checked={transformationRules.includes(rule.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setTransformationRules([...transformationRules, rule.id])
                    } else {
                      setTransformationRules(transformationRules.filter(r => r !== rule.id))
                    }
                  }}
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{rule.label}</p>
                  <p className="text-sm text-gray-600">{rule.desc}</p>
                </div>
                <Menu className="w-5 h-5 text-gray-400" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Preview</CardTitle>
          <CardDescription>Sample output with selected transformations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Sample data preview (first 5 rows):</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Days Overdue</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>ACC001</TableCell>
                  <TableCell>$5,000</TableCell>
                  <TableCell>45</TableCell>
                  <TableCell><Badge>31-60 days</Badge></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>ACC002</TableCell>
                  <TableCell>$3,500</TableCell>
                  <TableCell>72</TableCell>
                  <TableCell><Badge>61-90 days</Badge></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>ACC003</TableCell>
                  <TableCell>$8,200</TableCell>
                  <TableCell>38</TableCell>
                  <TableCell><Badge>31-60 days</Badge></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline">Cancel</Button>
        <Button className="bg-[#38a169] hover:bg-[#2f855a] text-white">
          <CheckCircle className="w-4 h-4 mr-2" />
          Save Template
        </Button>
      </div>
    </div>
  )
}

function ReviewView() {
  const [loading, setLoading] = useState(false)
  const [deliveryResponse, setDeliveryResponse] = useState<NormalizedAgentResponse | null>(null)

  const handleApproveAndSend = async () => {
    setLoading(true)
    try {
      const result = await callAIAgent(
        "Send the compiled collections report to the RSA CFO at cfo@rsa.com for January 2025",
        AGENT_IDS.REPORT_DELIVERY
      )
      setDeliveryResponse(result.response)
    } catch (error) {
      console.error('Error sending report:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Data Preview</CardTitle>
          <CardDescription>Review transformed dataset before sending</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account ID</TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Days Overdue</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 15 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-sm">ACC{String(i + 1).padStart(4, '0')}</TableCell>
                    <TableCell>Customer {i + 1}</TableCell>
                    <TableCell className="font-medium">${(Math.random() * 10000 + 1000).toFixed(2)}</TableCell>
                    <TableCell>{Math.floor(Math.random() * 90 + 30)}</TableCell>
                    <TableCell>
                      <Badge>
                        {i % 3 === 0 ? '31-60 days' : i % 3 === 1 ? '61-90 days' : '91+ days'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {i % 2 === 0 ? 'Internal' : 'Vendor'}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Validation Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">No duplicates found</p>
                <p className="text-sm text-green-700">All records are unique</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">Data merge successful</p>
                <p className="text-sm text-green-700">All sources merged without conflicts</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-900">3 records with missing data</p>
                <p className="text-sm text-yellow-700">Customer names missing for ACC0042, ACC0087, ACC0123</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {deliveryResponse && (
        <Card>
          <CardHeader>
            <CardTitle className="text-[#1a365d]">Delivery Status</CardTitle>
          </CardHeader>
          <CardContent>
            {deliveryResponse.status === 'success' && deliveryResponse.result && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#38a169]">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Report delivered successfully!</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Recipient:</p>
                    <p className="font-medium text-gray-900">{(deliveryResponse.result as DeliveryResult).recipient}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Subject:</p>
                    <p className="font-medium text-gray-900">{(deliveryResponse.result as DeliveryResult).subject}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Message ID:</p>
                    <p className="font-mono text-xs text-gray-900">{(deliveryResponse.result as DeliveryResult).message_id}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Attachment:</p>
                    <p className="font-medium text-gray-900">{(deliveryResponse.result as DeliveryResult).attachment_name}</p>
                  </div>
                </div>
              </div>
            )}

            {deliveryResponse.status === 'error' && (
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <div>
                  <p className="font-medium">Delivery failed</p>
                  <p className="text-sm">{(deliveryResponse.result as DeliveryResult).error_message || deliveryResponse.message}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Action Bar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <p>Ready to send report to configured recipients</p>
              <p className="mt-1 font-medium text-gray-900">Recipients: CFO (cfo@rsa.com), Collections Manager</p>
            </div>
            <Button
              onClick={handleApproveAndSend}
              disabled={loading}
              className="bg-[#38a169] hover:bg-[#2f855a] text-white"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5 mr-2" />
                  Approve & Send
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ConfigurationView() {
  return (
    <Tabs defaultValue="sources" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="sources">Data Sources</TabsTrigger>
        <TabsTrigger value="transformations">Transformations</TabsTrigger>
        <TabsTrigger value="recipients">Recipients</TabsTrigger>
        <TabsTrigger value="schedule">Schedule</TabsTrigger>
      </TabsList>

      <TabsContent value="sources" className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[#1a365d]">Data Sources</CardTitle>
                <CardDescription>Manage internal and vendor portal connections</CardDescription>
              </div>
              <Button className="bg-[#38a169] hover:bg-[#2f855a] text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Source
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {SAMPLE_SOURCES.map((source, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          source.type === 'internal' ? 'bg-blue-100' : 'bg-purple-100'
                        }`}>
                          <Database className={`w-6 h-6 ${
                            source.type === 'internal' ? 'text-blue-600' : 'text-purple-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{source.name}</p>
                          <p className="text-sm text-gray-600">Type: {source.type}</p>
                          <p className="text-xs text-gray-500 mt-1">Last sync: {source.lastSync}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-[#38a169] border-[#38a169]">
                          {source.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Test
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="transformations" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-[#1a365d]">Transformation Rules</CardTitle>
            <CardDescription>Define formulas, merge keys, and category mappings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="merge-key">Merge Key Field</Label>
                <Input id="merge-key" placeholder="account_id" className="mt-2" />
                <p className="text-xs text-gray-500 mt-1">Field used to match records across sources</p>
              </div>

              <div>
                <Label htmlFor="calculations">Custom Calculations</Label>
                <Textarea
                  id="calculations"
                  placeholder="total_overdue = balance * (days_overdue / 30)"
                  className="mt-2"
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="category-mapping">Category Mapping</Label>
                <div className="space-y-2 mt-2">
                  <div className="flex items-center gap-2">
                    <Input placeholder="31-60" className="flex-1" />
                    <span className="text-gray-500">→</span>
                    <Input placeholder="Medium Risk" className="flex-1" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Input placeholder="61-90" className="flex-1" />
                    <span className="text-gray-500">→</span>
                    <Input placeholder="High Risk" className="flex-1" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Input placeholder="91+" className="flex-1" />
                    <span className="text-gray-500">→</span>
                    <Input placeholder="Critical Risk" className="flex-1" />
                  </div>
                </div>
              </div>

              <Button className="bg-[#38a169] hover:bg-[#2f855a] text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Save Rules
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="recipients" className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[#1a365d]">Email Recipients</CardTitle>
                <CardDescription>Manage report distribution list</CardDescription>
              </div>
              <Button className="bg-[#38a169] hover:bg-[#2f855a] text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Recipient
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {SAMPLE_RECIPIENTS.map((recipient, i) => (
                <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1a365d] text-white flex items-center justify-center">
                      {recipient.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{recipient.name}</p>
                      <p className="text-sm text-gray-600">{recipient.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={recipient.active ? 'bg-[#38a169]' : 'bg-gray-400'}>
                      {recipient.active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="schedule" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-[#1a365d]">Report Schedule</CardTitle>
            <CardDescription>Configure automated report generation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="frequency">Frequency</Label>
                <Select defaultValue="daily">
                  <SelectTrigger id="frequency" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="time">Time</Label>
                <Input id="time" type="time" defaultValue="06:00" className="mt-2" />
              </div>

              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Select defaultValue="est">
                  <SelectTrigger id="timezone" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="est">Eastern Time (EST)</SelectItem>
                    <SelectItem value="cst">Central Time (CST)</SelectItem>
                    <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="bg-[#38a169] hover:bg-[#2f855a] text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Save Schedule
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

function HistoryView() {
  const [dateRange, setDateRange] = useState<string>('last7days')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger id="date-range" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last7days">Last 7 days</SelectItem>
                  <SelectItem value="last30days">Last 30 days</SelectItem>
                  <SelectItem value="last90days">Last 90 days</SelectItem>
                  <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Label htmlFor="status-filter">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger id="status-filter" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="complete">Complete</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" className="mt-8">
              <Filter className="w-4 h-4 mr-2" />
              Apply
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Report Archive</CardTitle>
          <CardDescription>Historical report execution logs</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#1a365d]">Date & Time</TableHead>
                <TableHead className="text-[#1a365d]">Sources Used</TableHead>
                <TableHead className="text-[#1a365d]">Records</TableHead>
                <TableHead className="text-[#1a365d]">Recipient</TableHead>
                <TableHead className="text-[#1a365d]">Status</TableHead>
                <TableHead className="text-[#1a365d]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SAMPLE_REPORTS.map((report) => (
                <TableRow key={report.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell className="font-medium text-gray-900">{report.date} 06:00</TableCell>
                  <TableCell className="text-gray-700">{report.sources}</TableCell>
                  <TableCell className="text-gray-700">{report.records > 0 ? report.records.toLocaleString() : '-'}</TableCell>
                  <TableCell className="text-gray-700">{report.recipient}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        report.status === 'Complete' ? 'bg-[#38a169]' :
                        report.status === 'Processing' ? 'bg-blue-500' :
                        'bg-red-500'
                      }
                    >
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1a365d]">Execution Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Reports</p>
              <p className="text-2xl font-bold text-[#1a365d]">127</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Successful</p>
              <p className="text-2xl font-bold text-[#38a169]">122</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Processing</p>
              <p className="text-2xl font-bold text-yellow-600">3</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Failed</p>
              <p className="text-2xl font-bold text-red-600">2</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header />

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'builder' && <ReportBuilderView />}
            {activeTab === 'review' && <ReviewView />}
            {activeTab === 'config' && <ConfigurationView />}
            {activeTab === 'history' && <HistoryView />}
          </div>
        </main>
      </div>
    </div>
  )
}
