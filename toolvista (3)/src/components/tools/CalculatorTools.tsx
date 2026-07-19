'use client'

import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import {
  Copy,
  RotateCcw,
  Calculator,
  Calendar,
  Tag,
  Receipt,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// ─────────────────────────────────────────────
// 1. Age Calculator Tool
// ─────────────────────────────────────────────
const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]

function calculateAge(dob: Date) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  let years = today.getFullYear() - dob.getFullYear()
  let months = today.getMonth() - dob.getMonth()
  let days = today.getDate() - dob.getDate()

  if (days < 0) {
    months--
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0)
    days += prevMonth.getDate()
  }
  if (months < 0) {
    years--
    months += 12
  }

  const totalDays = Math.floor(
    (today.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24)
  )

  // Next birthday
  const nextBirthday = new Date(
    today.getFullYear(),
    dob.getMonth(),
    dob.getDate()
  )
  if (nextBirthday <= today) {
    nextBirthday.setFullYear(nextBirthday.getFullYear() + 1)
  }
  const daysUntilBirthday = Math.ceil(
    (nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  )

  const dayOfBirth = DAY_NAMES[dob.getDay()]

  return { years, months, days, totalDays, daysUntilBirthday, dayOfBirth }
}

export function AgeCalculatorTool() {
  const [dob, setDob] = useState('')
  const [calculated, setCalculated] = useState(false)

  const age = useMemo(() => {
    if (!dob) return null
    const d = new Date(dob)
    if (isNaN(d.getTime())) return null
    return calculateAge(d)
  }, [dob, calculated])

  const handleCalculate = () => {
    if (!dob) {
      toast.error('Please select your date of birth')
      return
    }
    const d = new Date(dob)
    if (isNaN(d.getTime())) {
      toast.error('Invalid date')
      return
    }
    if (d > new Date()) {
      toast.error('Date of birth cannot be in the future')
      return
    }
    setCalculated(true)
    toast.success('Age calculated')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="age-dob" className="text-base font-medium">
            Date of Birth
          </Label>
          <div className="flex gap-2">
            <Input
              id="age-dob"
              type="date"
              value={dob}
              onChange={(e) => {
                setDob(e.target.value)
                setCalculated(false)
              }}
              max={new Date().toISOString().split('T')[0]}
              className="flex-1"
            />
            <Button onClick={handleCalculate}>
              <Calculator className="mr-1.5 size-4" />
              Calculate
            </Button>
          </div>
        </div>
      </div>

      {age && calculated && (
        <>
          <Separator />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Age</p>
                <p className="text-xl font-bold">
                  {age.years}y {age.months}m {age.days}d
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Total Days Lived</p>
                <p className="text-xl font-bold">{age.totalDays.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Next Birthday</p>
                <p className="text-xl font-bold">{age.daysUntilBirthday} days</p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Born On</p>
                <p className="text-xl font-bold">{age.dayOfBirth}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-3 py-4">
            <CardContent className="px-4">
              <p className="text-sm text-muted-foreground">Your exact age is</p>
              <p className="text-lg font-semibold">
                {age.years} years, {age.months} months, and {age.days} days
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                That&apos;s approximately{' '}
                {(age.totalDays / 365.25).toFixed(1)} years or{' '}
                {(age.totalDays * 24).toLocaleString()} hours
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 2. BMI Calculator Tool
// ─────────────────────────────────────────────
function getBMICategory(bmi: number): { label: string; color: string; textColor: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'bg-blue-500', textColor: 'text-blue-500' }
  if (bmi < 25) return { label: 'Normal', color: 'bg-green-500', textColor: 'text-green-500' }
  if (bmi < 30) return { label: 'Overweight', color: 'bg-yellow-500', textColor: 'text-yellow-500' }
  return { label: 'Obese', color: 'bg-red-500', textColor: 'text-red-500' }
}

export function BMICalculatorTool() {
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric')
  const [heightCm, setHeightCm] = useState('')
  const [feet, setFeet] = useState('')
  const [inches, setInches] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [weightLbs, setWeightLbs] = useState('')
  const [result, setResult] = useState<number | null>(null)

  const handleCalculate = () => {
    let heightM: number
    let weightKgVal: number

    if (unitSystem === 'metric') {
      if (!heightCm || !weightKg) {
        toast.error('Please enter height and weight')
        return
      }
      heightM = Number(heightCm) / 100
      weightKgVal = Number(weightKg)
    } else {
      if (!feet || !weightLbs) {
        toast.error('Please enter height and weight')
        return
      }
      const totalInches = Number(feet) * 12 + Number(inches || 0)
      heightM = totalInches * 0.0254
      weightKgVal = Number(weightLbs) * 0.453592
    }

    if (heightM <= 0 || weightKgVal <= 0) {
      toast.error('Please enter valid values')
      return
    }

    const bmi = weightKgVal / (heightM * heightM)
    setResult(Math.round(bmi * 10) / 10)
    toast.success('BMI calculated')
  }

  const category = result ? getBMICategory(result) : null
  const bmiPosition = result ? Math.min(Math.max((result / 40) * 100, 0), 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium">Unit System</Label>
        <Select value={unitSystem} onValueChange={(v) => { setUnitSystem(v as 'metric' | 'imperial'); setResult(null) }}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="metric">Metric (cm/kg)</SelectItem>
            <SelectItem value="imperial">Imperial (ft/lbs)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bmi-height">
            Height {unitSystem === 'metric' ? '(cm)' : '(feet)'}
          </Label>
          {unitSystem === 'metric' ? (
            <Input
              id="bmi-height"
              type="number"
              placeholder="e.g. 175"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
            />
          ) : (
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Feet"
                value={feet}
                onChange={(e) => setFeet(e.target.value)}
                className="flex-1"
              />
              <Input
                type="number"
                placeholder="Inches"
                value={inches}
                onChange={(e) => setInches(e.target.value)}
                className="flex-1"
              />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="bmi-weight">
            Weight {unitSystem === 'metric' ? '(kg)' : '(lbs)'}
          </Label>
          <Input
            id="bmi-weight"
            type="number"
            placeholder={unitSystem === 'metric' ? 'e.g. 70' : 'e.g. 154'}
            value={unitSystem === 'metric' ? weightKg : weightLbs}
            onChange={(e) =>
              unitSystem === 'metric'
                ? setWeightKg(e.target.value)
                : setWeightLbs(e.target.value)
            }
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleCalculate}>
          <Calculator className="mr-1.5 size-4" />
          Calculate BMI
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setResult(null)
            setHeightCm('')
            setFeet('')
            setInches('')
            setWeightKg('')
            setWeightLbs('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {result !== null && category && (
        <>
          <Separator />

          <Card className="gap-4 py-5">
            <CardContent className="px-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Your BMI</p>
                  <p className="text-4xl font-bold">{result}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={`${category.color} text-white border-0 text-base px-4 py-1`}
                >
                  {category.label}
                </Badge>
              </div>

              {/* Visual BMI Scale */}
              <div className="space-y-1">
                <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="absolute top-0 left-0 h-full w-[45%] rounded-l-full bg-blue-400"
                  />
                  <div
                    className="absolute top-0 left-[45%] h-full w-[16%] bg-green-400"
                  />
                  <div
                    className="absolute top-0 left-[61%] h-full w-[14%] bg-yellow-400"
                  />
                  <div
                    className="absolute top-0 left-[75%] h-full w-[25%] rounded-r-full bg-red-400"
                  />
                  {/* Marker */}
                  <div
                    className="absolute top-0 h-full w-1 -translate-x-1/2 bg-white shadow-md rounded-full"
                    style={{ left: `${bmiPosition}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Underweight</span>
                  <span>Normal</span>
                  <span>Overweight</span>
                  <span>Obese</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>&lt;18.5</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>40+</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 3. Percentage Calculator Tool
// ─────────────────────────────────────────────
export function PercentageCalculatorTool() {
  // Tab 1: What is X% of Y?
  const [pctX, setPctX] = useState('')
  const [pctY, setPctY] = useState('')

  // Tab 2: X is what % of Y?
  const [pctOfX, setPctOfX] = useState('')
  const [pctOfY, setPctOfY] = useState('')

  // Tab 3: Percentage change
  const [pctFrom, setPctFrom] = useState('')
  const [pctTo, setPctTo] = useState('')

  const result1 = useMemo(() => {
    const x = parseFloat(pctX)
    const y = parseFloat(pctY)
    if (isNaN(x) || isNaN(y)) return null
    return (x / 100) * y
  }, [pctX, pctY])

  const result2 = useMemo(() => {
    const x = parseFloat(pctOfX)
    const y = parseFloat(pctOfY)
    if (isNaN(x) || isNaN(y) || y === 0) return null
    return (x / y) * 100
  }, [pctOfX, pctOfY])

  const result3 = useMemo(() => {
    const from = parseFloat(pctFrom)
    const to = parseFloat(pctTo)
    if (isNaN(from) || isNaN(to) || from === 0) return null
    return ((to - from) / Math.abs(from)) * 100
  }, [pctFrom, pctTo])

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <Tabs defaultValue="tab1" className="space-y-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="tab1">X% of Y</TabsTrigger>
        <TabsTrigger value="tab2">X is ?% of Y</TabsTrigger>
        <TabsTrigger value="tab3">% Change</TabsTrigger>
      </TabsList>

      {/* Tab 1: What is X% of Y? */}
      <TabsContent value="tab1" className="space-y-4">
        <Card className="gap-4 py-5">
          <CardContent className="px-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="space-y-2">
                <Label>What is</Label>
                <Input
                  type="number"
                  placeholder="X"
                  value={pctX}
                  onChange={(e) => setPctX(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>% of</Label>
                <Input
                  type="number"
                  placeholder="Y"
                  value={pctY}
                  onChange={(e) => setPctY(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>?</Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={result1 !== null ? result1.toLocaleString(undefined, { maximumFractionDigits: 4 }) : ''}
                    placeholder="Result"
                    className="font-semibold"
                  />
                  <Button variant="outline" size="icon" onClick={() => result1 !== null && handleCopy(String(result1))} disabled={result1 === null}>
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
            {result1 !== null && (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium">{pctX}%</span> of{' '}
                <span className="font-medium">{pctY}</span> ={' '}
                <span className="font-medium text-foreground">({pctX} / 100) × {pctY} = {result1.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Tab 2: X is what % of Y? */}
      <TabsContent value="tab2" className="space-y-4">
        <Card className="gap-4 py-5">
          <CardContent className="px-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="X"
                  value={pctOfX}
                  onChange={(e) => setPctOfX(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>is what % of</Label>
                <Input
                  type="number"
                  placeholder="Y"
                  value={pctOfY}
                  onChange={(e) => setPctOfY(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>?</Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={result2 !== null ? `${result2.toLocaleString(undefined, { maximumFractionDigits: 4 })}%` : ''}
                    placeholder="Result"
                    className="font-semibold"
                  />
                  <Button variant="outline" size="icon" onClick={() => result2 !== null && handleCopy(`${result2}%`)} disabled={result2 === null}>
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
            {result2 !== null && (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium">{pctOfX}</span> is{' '}
                <span className="font-medium text-foreground">{result2.toLocaleString(undefined, { maximumFractionDigits: 4 })}%</span> of{' '}
                <span className="font-medium">{pctOfY}</span>
                {' '}= ({pctOfX} / {pctOfY}) × 100
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Tab 3: Percentage change */}
      <TabsContent value="tab3" className="space-y-4">
        <Card className="gap-4 py-5">
          <CardContent className="px-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 items-end">
              <div className="space-y-2">
                <Label>From</Label>
                <Input
                  type="number"
                  placeholder="Old value"
                  value={pctFrom}
                  onChange={(e) => setPctFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>To</Label>
                <Input
                  type="number"
                  placeholder="New value"
                  value={pctTo}
                  onChange={(e) => setPctTo(e.target.value)}
                />
              </div>
            </div>
            {result3 !== null && (
              <>
                <div className="flex items-center gap-2">
                  <Label>Change:</Label>
                  <span className={`text-2xl font-bold ${result3 >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {result3 >= 0 ? '+' : ''}{result3.toLocaleString(undefined, { maximumFractionDigits: 4 })}%
                  </span>
                  <Button variant="outline" size="sm" onClick={() => handleCopy(`${result3}%`)}>
                    <Copy className="mr-1.5 size-4" />
                    Copy
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Change = (({pctTo} - {pctFrom}) / |{pctFrom}|) × 100 = {result3.toLocaleString(undefined, { maximumFractionDigits: 4 })}%
                </p>
                <p className="text-sm">
                  {result3 > 0 ? (
                    <span className="text-green-500 font-medium">↑ Increase</span>
                  ) : result3 < 0 ? (
                    <span className="text-red-500 font-medium">↓ Decrease</span>
                  ) : (
                    <span className="text-muted-foreground">No change</span>
                  )}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

// ─────────────────────────────────────────────
// 4. EMI Calculator Tool
// ─────────────────────────────────────────────
export function EMICalculatorTool() {
  const [loanAmount, setLoanAmount] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [tenure, setTenure] = useState('')
  const [tenureUnit, setTenureUnit] = useState<'months' | 'years'>('years')
  const [result, setResult] = useState<{
    emi: number
    totalInterest: number
    totalPayment: number
  } | null>(null)

  const handleCalculate = () => {
    const P = parseFloat(loanAmount)
    const annualRate = parseFloat(interestRate)
    let n = parseFloat(tenure)

    if (isNaN(P) || isNaN(annualRate) || isNaN(n) || P <= 0 || annualRate < 0 || n <= 0) {
      toast.error('Please enter valid values')
      return
    }

    if (tenureUnit === 'years') {
      n = n * 12
    }

    const r = annualRate / 12 / 100

    let emi: number
    if (r === 0) {
      emi = P / n
    } else {
      emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    }

    const totalPayment = emi * n
    const totalInterest = totalPayment - P

    setResult({
      emi: Math.round(emi * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
    })
    toast.success('EMI calculated')
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="emi-amount">Loan Amount ($)</Label>
          <Input
            id="emi-amount"
            type="number"
            placeholder="e.g. 500000"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emi-rate">Interest Rate (%)</Label>
          <Input
            id="emi-rate"
            type="number"
            placeholder="e.g. 8.5"
            step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emi-tenure">Tenure</Label>
          <div className="flex gap-2">
            <Input
              id="emi-tenure"
              type="number"
              placeholder="e.g. 20"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              className="flex-1"
            />
            <Select value={tenureUnit} onValueChange={(v) => setTenureUnit(v as 'months' | 'years')}>
              <SelectTrigger className="w-[110px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="years">Years</SelectItem>
                <SelectItem value="months">Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleCalculate}>
          <Calculator className="mr-1.5 size-4" />
          Calculate EMI
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setResult(null)
            setLoanAmount('')
            setInterestRate('')
            setTenure('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {result && (
        <>
          <Separator />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Monthly EMI</p>
                  <Button variant="ghost" size="icon" className="size-6" onClick={() => handleCopy(`$${result.emi.toLocaleString()}`)}>
                    <Copy className="size-3" />
                  </Button>
                </div>
                <p className="text-2xl font-bold text-primary">
                  ${result.emi.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Total Interest</p>
                <p className="text-2xl font-bold text-orange-500">
                  ${result.totalInterest.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Total Payment</p>
                <p className="text-2xl font-bold">
                  ${result.totalPayment.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-3 py-4">
            <CardContent className="px-4 space-y-2">
              <p className="text-sm font-medium">Breakdown</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex-1">
                  <div className="mb-1 h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${(parseFloat(loanAmount) / result.totalPayment) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Principal: ${parseFloat(loanAmount).toLocaleString()}
                  </p>
                </div>
                <div className="flex-1">
                  <div className="mb-1 h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-orange-400 transition-all"
                      style={{
                        width: `${(result.totalInterest / result.totalPayment) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Interest: ${result.totalInterest.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 5. Loan Calculator Tool (with Amortization)
// ─────────────────────────────────────────────
interface AmortizationRow {
  month: number
  emi: number
  principal: number
  interest: number
  balance: number
}

export function LoanCalculatorTool() {
  const [loanAmount, setLoanAmount] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [termYears, setTermYears] = useState('')
  const [schedule, setSchedule] = useState<AmortizationRow[] | null>(null)
  const [summary, setSummary] = useState<{
    emi: number
    totalInterest: number
    totalPayment: number
  } | null>(null)

  const handleCalculate = () => {
    const P = parseFloat(loanAmount)
    const annualRate = parseFloat(interestRate)
    const years = parseFloat(termYears)

    if (isNaN(P) || isNaN(annualRate) || isNaN(years) || P <= 0 || annualRate < 0 || years <= 0) {
      toast.error('Please enter valid values')
      return
    }

    const n = years * 12
    const r = annualRate / 12 / 100

    let emi: number
    if (r === 0) {
      emi = P / n
    } else {
      emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    }

    const rows: AmortizationRow[] = []
    let balance = P
    const displayMonths = Math.min(n, 12)

    for (let i = 1; i <= displayMonths; i++) {
      const interestPayment = balance * r
      const principalPayment = emi - interestPayment
      balance = Math.max(balance - principalPayment, 0)
      rows.push({
        month: i,
        emi: Math.round(emi * 100) / 100,
        principal: Math.round(principalPayment * 100) / 100,
        interest: Math.round(interestPayment * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      })
    }

    setSchedule(rows)
    setSummary({
      emi: Math.round(emi * 100) / 100,
      totalInterest: Math.round((emi * n - P) * 100) / 100,
      totalPayment: Math.round(emi * n * 100) / 100,
    })
    toast.success('Loan calculated')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="loan-amount">Loan Amount ($)</Label>
          <Input
            id="loan-amount"
            type="number"
            placeholder="e.g. 300000"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="loan-rate">Annual Interest Rate (%)</Label>
          <Input
            id="loan-rate"
            type="number"
            placeholder="e.g. 6.5"
            step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="loan-term">Loan Term (Years)</Label>
          <Input
            id="loan-term"
            type="number"
            placeholder="e.g. 30"
            value={termYears}
            onChange={(e) => setTermYears(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleCalculate}>
          <Calculator className="mr-1.5 size-4" />
          Calculate
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setSchedule(null)
            setSummary(null)
            setLoanAmount('')
            setInterestRate('')
            setTermYears('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {summary && (
        <>
          <Separator />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Monthly Payment</p>
                <p className="text-2xl font-bold text-primary">
                  ${summary.emi.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Total Interest</p>
                <p className="text-2xl font-bold text-orange-500">
                  ${summary.totalInterest.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Total Payment</p>
                <p className="text-2xl font-bold">
                  ${summary.totalPayment.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {schedule && schedule.length > 0 && (
        <Card className="gap-4 py-4">
          <CardHeader className="px-4 pb-0">
            <CardTitle className="text-base">
              Amortization Schedule (First 12 Months)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">Month</TableHead>
                  <TableHead className="text-right">Payment</TableHead>
                  <TableHead className="text-right">Principal</TableHead>
                  <TableHead className="text-right">Interest</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((row) => (
                  <TableRow key={row.month}>
                    <TableCell>{row.month}</TableCell>
                    <TableCell className="text-right">
                      ${row.emi.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-green-600">
                      ${row.principal.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-orange-500">
                      ${row.interest.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${row.balance.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 6. Discount Calculator Tool
// ─────────────────────────────────────────────
export function DiscountCalculatorTool() {
  const [originalPrice, setOriginalPrice] = useState('')
  const [discountValue, setDiscountValue] = useState('')
  const [discountMode, setDiscountMode] = useState<'percent' | 'flat'>('percent')
  const [taxPercent, setTaxPercent] = useState('')
  const [result, setResult] = useState<{
    discountAmount: number
    priceAfterDiscount: number
    taxAmount: number
    finalPrice: number
    savingsPercent: number
  } | null>(null)

  const handleCalculate = () => {
    const price = parseFloat(originalPrice)
    const discount = parseFloat(discountValue)
    const tax = parseFloat(taxPercent || '0')

    if (isNaN(price) || price <= 0) {
      toast.error('Please enter a valid original price')
      return
    }
    if (isNaN(discount) || discount < 0) {
      toast.error('Please enter a valid discount')
      return
    }

    let discountAmount: number
    if (discountMode === 'percent') {
      if (discount > 100) {
        toast.error('Discount percentage cannot exceed 100%')
        return
      }
      discountAmount = (price * discount) / 100
    } else {
      if (discount > price) {
        toast.error('Flat discount cannot exceed original price')
        return
      }
      discountAmount = discount
    }

    const priceAfterDiscount = price - discountAmount
    const taxAmount = (priceAfterDiscount * tax) / 100
    const finalPrice = priceAfterDiscount + taxAmount
    const savingsPercent = (discountAmount / price) * 100

    setResult({
      discountAmount: Math.round(discountAmount * 100) / 100,
      priceAfterDiscount: Math.round(priceAfterDiscount * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      finalPrice: Math.round(finalPrice * 100) / 100,
      savingsPercent: Math.round(savingsPercent * 10) / 10,
    })
    toast.success('Discount calculated')
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="disc-price">Original Price ($)</Label>
          <Input
            id="disc-price"
            type="number"
            placeholder="e.g. 199.99"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="disc-value">Discount</Label>
          <div className="flex gap-2">
            <Input
              id="disc-value"
              type="number"
              placeholder={discountMode === 'percent' ? 'e.g. 25' : 'e.g. 50'}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="flex-1"
            />
            <Select value={discountMode} onValueChange={(v) => setDiscountMode(v as 'percent' | 'flat')}>
              <SelectTrigger className="w-[90px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">%</SelectItem>
                <SelectItem value="flat">$</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="disc-tax">Tax % (optional)</Label>
          <Input
            id="disc-tax"
            type="number"
            placeholder="e.g. 8"
            step="0.1"
            value={taxPercent}
            onChange={(e) => setTaxPercent(e.target.value)}
          />
        </div>
        <div className="flex items-end">
          <Button onClick={handleCalculate} className="w-full">
            <Tag className="mr-1.5 size-4" />
            Calculate
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => {
            setResult(null)
            setOriginalPrice('')
            setDiscountValue('')
            setTaxPercent('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {result && (
        <>
          <Separator />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">You Save</p>
                <p className="text-xl font-bold text-green-500">
                  ${result.discountAmount.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">{result.savingsPercent}% off</p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">After Discount</p>
                <p className="text-xl font-bold">
                  ${result.priceAfterDiscount.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">Tax</p>
                <p className="text-xl font-bold">
                  ${result.taxAmount.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4 border-primary">
              <CardContent className="px-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Final Price</p>
                  <Button variant="ghost" size="icon" className="size-6" onClick={() => handleCopy(`$${result.finalPrice}`)}>
                    <Copy className="size-3" />
                  </Button>
                </div>
                <p className="text-2xl font-bold text-primary">
                  ${result.finalPrice.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 7. GST Calculator Tool
// ─────────────────────────────────────────────
export function GSTCalculatorTool() {
  const [amount, setAmount] = useState('')
  const [gstRate, setGstRate] = useState('18')
  const [mode, setMode] = useState<'add' | 'remove'>('add')
  const [result, setResult] = useState<{
    baseAmount: number
    gstAmount: number
    cgst: number
    sgst: number
    totalAmount: number
  } | null>(null)

  const handleCalculate = () => {
    const amt = parseFloat(amount)
    const rate = parseFloat(gstRate)

    if (isNaN(amt) || amt <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    let baseAmount: number
    let gstAmount: number

    if (mode === 'add') {
      baseAmount = amt
      gstAmount = (amt * rate) / 100
    } else {
      // Remove GST: total = base * (1 + rate/100) => base = total / (1 + rate/100)
      baseAmount = amt / (1 + rate / 100)
      gstAmount = amt - baseAmount
    }

    const cgst = gstAmount / 2
    const sgst = gstAmount / 2
    const totalAmount = baseAmount + gstAmount

    setResult({
      baseAmount: Math.round(baseAmount * 100) / 100,
      gstAmount: Math.round(gstAmount * 100) / 100,
      cgst: Math.round(cgst * 100) / 100,
      sgst: Math.round(sgst * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    })
    toast.success('GST calculated')
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="gst-amount">
            Amount ({mode === 'add' ? 'Base' : 'Total with GST'}) ($)
          </Label>
          <Input
            id="gst-amount"
            type="number"
            placeholder="e.g. 1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>GST Rate</Label>
          <Select value={gstRate} onValueChange={setGstRate}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5%</SelectItem>
              <SelectItem value="12">12%</SelectItem>
              <SelectItem value="18">18%</SelectItem>
              <SelectItem value="28">28%</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Mode</Label>
          <Select value={mode} onValueChange={(v) => { setMode(v as 'add' | 'remove'); setResult(null) }}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="add">Add GST</SelectItem>
              <SelectItem value="remove">Remove GST</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleCalculate}>
          <Receipt className="mr-1.5 size-4" />
          Calculate
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setResult(null)
            setAmount('')
            toast.success('Cleared')
          }}
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </Button>
      </div>

      {result && (
        <>
          <Separator />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">
                  {mode === 'add' ? 'Base Amount' : 'Base Amount'}
                </p>
                <p className="text-xl font-bold">${result.baseAmount.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4">
              <CardContent className="px-4">
                <p className="text-xs text-muted-foreground">GST Amount</p>
                <p className="text-xl font-bold text-orange-500">
                  ${result.gstAmount.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card className="gap-2 py-4 border-primary col-span-2 sm:col-span-1">
              <CardContent className="px-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                  <Button variant="ghost" size="icon" className="size-6" onClick={() => handleCopy(`$${result.totalAmount}`)}>
                    <Copy className="size-3" />
                  </Button>
                </div>
                <p className="text-2xl font-bold text-primary">
                  ${result.totalAmount.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="gap-3 py-4">
            <CardContent className="px-4 space-y-3">
              <p className="text-sm font-medium">CGST / SGST Split</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-xs text-muted-foreground">CGST ({parseFloat(gstRate) / 2}%)</p>
                  <p className="text-lg font-bold">${result.cgst.toLocaleString()}</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-xs text-muted-foreground">SGST ({parseFloat(gstRate) / 2}%)</p>
                  <p className="text-lg font-bold">${result.sgst.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// 8. Date Calculator Tool
// ─────────────────────────────────────────────
export function DateCalculatorTool() {
  // Mode 1: Difference between dates
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [diffResult, setDiffResult] = useState<{
    totalDays: number
    years: number
    months: number
    days: number
    weeks: number
  } | null>(null)

  // Mode 2: Add/Subtract days
  const [baseDate, setBaseDate] = useState('')
  const [daysToAdd, setDaysToAdd] = useState('')
  const [addSubtractMode, setAddSubtractMode] = useState<'add' | 'subtract'>('add')
  const [dateResult, setDateResult] = useState<string | null>(null)

  const handleDiffCalculate = () => {
    if (!startDate || !endDate) {
      toast.error('Please select both dates')
      return
    }
    const s = new Date(startDate)
    const e = new Date(endDate)
    if (isNaN(s.getTime()) || isNaN(e.getTime())) {
      toast.error('Invalid dates')
      return
    }

    const totalDays = Math.round(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24))

    // Calculate years, months, days
    let earlier = s < e ? s : e
    let later = s < e ? e : s

    let years = later.getFullYear() - earlier.getFullYear()
    let months = later.getMonth() - earlier.getMonth()
    let days = later.getDate() - earlier.getDate()

    if (days < 0) {
      months--
      const prevMonth = new Date(later.getFullYear(), later.getMonth(), 0)
      days += prevMonth.getDate()
    }
    if (months < 0) {
      years--
      months += 12
    }

    setDiffResult({
      totalDays,
      years,
      months,
      days,
      weeks: Math.floor(totalDays / 7),
    })
    toast.success('Date difference calculated')
  }

  const handleDateAddSubtract = () => {
    if (!baseDate || !daysToAdd) {
      toast.error('Please fill in all fields')
      return
    }
    const d = new Date(baseDate)
    const days = parseInt(daysToAdd)
    if (isNaN(d.getTime()) || isNaN(days)) {
      toast.error('Invalid values')
      return
    }

    const result = new Date(d)
    if (addSubtractMode === 'add') {
      result.setDate(result.getDate() + days)
    } else {
      result.setDate(result.getDate() - days)
    }

    setDateResult(result.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }))
    toast.success('Date calculated')
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <Tabs defaultValue="diff" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="diff">Difference Between Dates</TabsTrigger>
        <TabsTrigger value="addsub">Add / Subtract Days</TabsTrigger>
      </TabsList>

      <TabsContent value="diff" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="diff-start">Start Date</Label>
            <Input
              id="diff-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="diff-end">End Date</Label>
            <Input
              id="diff-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleDiffCalculate} className="w-full">
              <Calendar className="mr-1.5 size-4" />
              Calculate
            </Button>
          </div>
        </div>

        {diffResult && (
          <>
            <Separator />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Total Days</p>
                  <p className="text-xl font-bold">{diffResult.totalDays.toLocaleString()}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Weeks</p>
                  <p className="text-xl font-bold">{diffResult.weeks}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Years</p>
                  <p className="text-xl font-bold">{diffResult.years}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Months</p>
                  <p className="text-xl font-bold">{diffResult.months}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Days</p>
                  <p className="text-xl font-bold">{diffResult.days}</p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </TabsContent>

      <TabsContent value="addsub" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="addsub-date">Start Date</Label>
            <Input
              id="addsub-date"
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Operation</Label>
            <Select value={addSubtractMode} onValueChange={(v) => setAddSubtractMode(v as 'add' | 'subtract')}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add">Add (+)</SelectItem>
                <SelectItem value="subtract">Subtract (−)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="addsub-days">Days</Label>
            <Input
              id="addsub-days"
              type="number"
              placeholder="e.g. 30"
              value={daysToAdd}
              onChange={(e) => setDaysToAdd(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleDateAddSubtract} className="w-full">
              <Calendar className="mr-1.5 size-4" />
              Calculate
            </Button>
          </div>
        </div>

        {dateResult && (
          <>
            <Separator />
            <Card className="gap-3 py-5">
              <CardContent className="px-6">
                <p className="text-sm text-muted-foreground">Result Date</p>
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold">{dateResult}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(dateResult)}>
                    <Copy className="mr-1.5 size-4" />
                    Copy
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </TabsContent>
    </Tabs>
  )
}

// ─────────────────────────────────────────────
// 9. Time Calculator Tool
// ─────────────────────────────────────────────
function parseTimeToMinutes(timeStr: string): number | null {
  if (!timeStr) return null
  const parts = timeStr.split(':')
  if (parts.length !== 2) return null
  const h = parseInt(parts[0])
  const m = parseInt(parts[1])
  if (isNaN(h) || isNaN(m)) return null
  return h * 60 + m
}

export function TimeCalculatorTool() {
  // Mode 1: Time Difference
  const [timeStart, setTimeStart] = useState('')
  const [timeEnd, setTimeEnd] = useState('')
  const [timeDiffResult, setTimeDiffResult] = useState<{
    totalMinutes: number
    hours: number
    minutes: number
    display: string
  } | null>(null)

  // Mode 2: Add/Subtract Time
  const [timeBase, setTimeBase] = useState('')
  const [hoursToAdd, setHoursToAdd] = useState('')
  const [minutesToAdd, setMinutesToAdd] = useState('')
  const [timeAddSubMode, setTimeAddSubMode] = useState<'add' | 'subtract'>('add')
  const [timeAddResult, setTimeAddResult] = useState<string | null>(null)

  const handleTimeDiff = () => {
    if (!timeStart || !timeEnd) {
      toast.error('Please enter both times')
      return
    }
    const startMin = parseTimeToMinutes(timeStart)
    const endMin = parseTimeToMinutes(timeEnd)
    if (startMin === null || endMin === null) {
      toast.error('Invalid time format')
      return
    }

    let diff = endMin - startMin
    // Handle crossing midnight
    if (diff < 0) diff += 24 * 60

    const hours = Math.floor(diff / 60)
    const minutes = diff % 60

    setTimeDiffResult({
      totalMinutes: diff,
      hours,
      minutes,
      display: `${hours}h ${minutes}m`,
    })
    toast.success('Time difference calculated')
  }

  const handleTimeAddSub = () => {
    if (!timeBase) {
      toast.error('Please enter a start time')
      return
    }
    const baseMin = parseTimeToMinutes(timeBase)
    if (baseMin === null) {
      toast.error('Invalid time format')
      return
    }

    const h = parseInt(hoursToAdd || '0')
    const m = parseInt(minutesToAdd || '0')
    if (isNaN(h) || isNaN(m)) {
      toast.error('Invalid hours/minutes')
      return
    }

    let result = baseMin
    if (timeAddSubMode === 'add') {
      result += h * 60 + m
    } else {
      result -= h * 60 + m
    }

    // Wrap around 24 hours
    result = ((result % (24 * 60)) + 24 * 60) % (24 * 60)

    const rh = Math.floor(result / 60)
    const rm = result % 60
    const formatted = `${String(rh).padStart(2, '0')}:${String(rm).padStart(2, '0')}`

    setTimeAddResult(formatted)
    toast.success('Time calculated')
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied to clipboard')
  }

  return (
    <Tabs defaultValue="difference" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="difference">Time Difference</TabsTrigger>
        <TabsTrigger value="addsub">Add / Subtract Time</TabsTrigger>
      </TabsList>

      <TabsContent value="difference" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="time-start">Start Time</Label>
            <Input
              id="time-start"
              type="time"
              value={timeStart}
              onChange={(e) => setTimeStart(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time-end">End Time</Label>
            <Input
              id="time-end"
              type="time"
              value={timeEnd}
              onChange={(e) => setTimeEnd(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleTimeDiff} className="w-full">
              <Clock className="mr-1.5 size-4" />
              Calculate
            </Button>
          </div>
        </div>

        {timeDiffResult && (
          <>
            <Separator />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card className="gap-2 py-4 border-primary">
                <CardContent className="px-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <Button variant="ghost" size="icon" className="size-6" onClick={() => handleCopy(timeDiffResult.display)}>
                      <Copy className="size-3" />
                    </Button>
                  </div>
                  <p className="text-2xl font-bold text-primary">{timeDiffResult.display}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Hours</p>
                  <p className="text-2xl font-bold">{timeDiffResult.hours}</p>
                </CardContent>
              </Card>
              <Card className="gap-2 py-4">
                <CardContent className="px-4">
                  <p className="text-xs text-muted-foreground">Minutes</p>
                  <p className="text-2xl font-bold">{timeDiffResult.minutes}</p>
                </CardContent>
              </Card>
            </div>
            <p className="text-sm text-muted-foreground">
              Total: {timeDiffResult.totalMinutes} minutes
            </p>
          </>
        )}
      </TabsContent>

      <TabsContent value="addsub" className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <Label htmlFor="time-base">Start Time</Label>
            <Input
              id="time-base"
              type="time"
              value={timeBase}
              onChange={(e) => setTimeBase(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Operation</Label>
            <Select value={timeAddSubMode} onValueChange={(v) => setTimeAddSubMode(v as 'add' | 'subtract')}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add">Add (+)</SelectItem>
                <SelectItem value="subtract">Subtract (−)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="time-hours">Hours</Label>
            <Input
              id="time-hours"
              type="number"
              placeholder="0"
              min="0"
              value={hoursToAdd}
              onChange={(e) => setHoursToAdd(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time-minutes">Minutes</Label>
            <Input
              id="time-minutes"
              type="number"
              placeholder="0"
              min="0"
              value={minutesToAdd}
              onChange={(e) => setMinutesToAdd(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={handleTimeAddSub} className="w-full">
              <Clock className="mr-1.5 size-4" />
              Calculate
            </Button>
          </div>
        </div>

        {timeAddResult && (
          <>
            <Separator />
            <Card className="gap-3 py-5">
              <CardContent className="px-6">
                <p className="text-sm text-muted-foreground">Result Time</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-bold font-mono">{timeAddResult}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(timeAddResult)}>
                    <Copy className="mr-1.5 size-4" />
                    Copy
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </TabsContent>
    </Tabs>
  )
}