const clamp = (value, minimum, maximum) =>
    Math.min(Math.max(value, minimum), maximum)

const MODEL_RULES = {
    percentageMaximum: 100,
    operatingDaysMaximum: 31,
    score: {
        margin: { maximumPoints: 30, offset: 20, multiplier: 0.6 },
        rent: { maximumPoints: 20 },
        capacity: { maximumPenaltyPoints: 15, penaltyAfterUtilization: 100, penaltyPerPoint: 0.3 },
        labels: { strong: 70, promising: 50, needsRefinement: 30 },
    },
    recommendations: {
        rentToRevenuePercent: 15,
        rawMaterialVarianceFraction: 0.1,
        capacityUtilizationPercent: 100,
    },
}

const numberValue = (value) => {
    if (typeof value !== 'number' && typeof value !== 'string') return null
    if (typeof value === 'string' && value.trim() === '') return null

    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
}

const parseTime = (value) => {
    if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
        return null
    }

    const [hours, minutes] = value.split(':').map(Number)
    return hours * 60 + minutes
}

const getOperatingHours = (range) => {
    if (!range?.open && !range?.close) return { hours: null, error: null }
    if (!range?.open || !range?.close) {
        return {
            hours: null,
            error: {
                field: 'operations.operatingHours',
                message: 'Enter both opening and closing times, or leave both blank.',
            },
        }
    }

    const open = parseTime(range.open)
    const close = parseTime(range.close)
    if (open === null || close === null) {
        return {
            hours: null,
            error: {
                field: 'operations.operatingHours',
                message: 'Enter valid opening and closing times.',
            },
        }
    }

    const minutes = close > open ? close - open : close + 1440 - open
    if (minutes > 24 * 60) {
        return {
            hours: null,
            error: {
                field: 'operations.operatingHours',
                message: 'Operating hours cannot exceed 24 hours.',
            },
        }
    }

    return { hours: minutes / 60, error: null }
}

const round = (value, places = 2) => {
    if (!Number.isFinite(value)) return null
    return Number(value.toFixed(places))
}

export function validateAnalysisData(data) {
    const errors = []
    const addError = (field, label, message) => errors.push({ field, label, message })

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            errors: [{ field: '', label: 'Analysis', message: 'Please provide valid café analysis data.' }],
        }
    }

    const groups = ['rent', 'operations', 'sales', 'costs']
    for (const group of groups) {
        if (data[group] !== undefined && (data[group] === null || typeof data[group] !== 'object' || Array.isArray(data[group]))) {
            addError(group, group, 'Enter valid analysis data for this section.')
        }
    }

    const rent = data.rent || {}
    const operations = data.operations || {}
    const sales = data.sales || {}
    const costs = data.costs || {}

    if (operations.operatingHours !== undefined && operations.operatingHours !== null &&
        (typeof operations.operatingHours !== 'object' || Array.isArray(operations.operatingHours))) {
        addError('operations.operatingHours', 'Operating hours', 'Enter opening and closing times in the supported format.')
    }

    const requiredNumericFields = [
        ['rent.rent', 'Monthly rent', rent.rent],
        ['operations.operatingDays', 'Operating days', operations.operatingDays],
        ['operations.employeeCount', 'Employee count', operations.employeeCount],
        ['operations.averageSalary', 'Average employee salary', operations.averageSalary],
        ['sales.averageOrderValue', 'Average order value', sales.averageOrderValue],
        ['sales.customersPerDay', 'Customers per day', sales.customersPerDay],
        ['sales.foodCostPercentage', 'Food cost percentage', sales.foodCostPercentage],
        ['sales.deliverySalesPercentage', 'Expected delivery sales share', sales.deliverySalesPercentage],
        ['costs.initialInvestment', 'Initial investment', costs.initialInvestment],
        ['costs.monthlyOverheads', 'Monthly overheads', costs.monthlyOverheads],
    ]

    const optionalNumericFields = [
        ['operations.seatingCapacity', 'Seating capacity', operations.seatingCapacity],
        ['operations.seatTurnsPerHour', 'Customer turns per seat per hour', operations.seatTurnsPerHour],
        ['sales.deliveryFees', 'Monthly delivery fees', sales.deliveryFees],
        ['costs.rawMaterials', 'Monthly raw-material budget', costs.rawMaterials],
    ]

    const parsed = new Map()
    for (const [field, label, value] of requiredNumericFields) {
        const number = numberValue(value)
        if (number === null) {
            addError(field, label, `${label} is required and must be a valid number.`)
        } else if (number < 0) {
            addError(field, label, `${label} cannot be negative.`)
        } else {
            parsed.set(field, number)
        }
    }

    for (const [field, label, value] of optionalNumericFields) {
        if (value === undefined || value === null || value === '') continue
        const number = numberValue(value)
        if (number === null) {
            addError(field, label, `${label} must be a valid number.`)
        } else if (number < 0) {
            addError(field, label, `${label} cannot be negative.`)
        } else {
            parsed.set(field, number)
        }
    }

    const operatingDays = parsed.get('operations.operatingDays')
    if (operatingDays !== undefined && (!Number.isInteger(operatingDays) || operatingDays < 1 || operatingDays > MODEL_RULES.operatingDaysMaximum)) {
        addError('operations.operatingDays', 'Operating days', `Operating days must be a whole number from 1 to ${MODEL_RULES.operatingDaysMaximum}.`)
    }

    const employeeCount = parsed.get('operations.employeeCount')
    if (employeeCount !== undefined && !Number.isInteger(employeeCount)) {
        addError('operations.employeeCount', 'Employee count', 'Employee count must be a whole number.')
    }

    const seatingCapacity = parsed.get('operations.seatingCapacity')
    if (seatingCapacity !== undefined && !Number.isInteger(seatingCapacity)) {
        addError('operations.seatingCapacity', 'Seating capacity', 'Seating capacity must be a whole number.')
    }

    for (const [field, label] of [
        ['sales.foodCostPercentage', 'Food cost percentage'],
        ['sales.deliverySalesPercentage', 'Expected delivery sales share'],
    ]) {
        const value = parsed.get(field)
        if (value !== undefined && value > MODEL_RULES.percentageMaximum) {
            addError(field, label, `${label} cannot exceed ${MODEL_RULES.percentageMaximum}%.`)
        }
    }

    const { error: hoursError } = getOperatingHours(operations.operatingHours)
    if (hoursError) addError(hoursError.field, 'Operating hours', hoursError.message)

    return { errors, parsed }
}

export function calculateAnalysis(data, parsed) {
    const operations = data.operations || {}

    const value = (field, fallback = 0) => parsed.get(field) ?? fallback
    const monthlyRent = value('rent.rent')
    const operatingDays = value('operations.operatingDays')
    const employeeCount = value('operations.employeeCount')
    const averageSalary = value('operations.averageSalary')
    const averageOrderValue = value('sales.averageOrderValue')
    const customersPerDay = value('sales.customersPerDay')
    const foodCostPercentage = value('sales.foodCostPercentage')
    const deliveryShare = value('sales.deliverySalesPercentage') / 100
    const deliveryFees = value('sales.deliveryFees')
    const initialInvestment = value('costs.initialInvestment')
    const monthlyOverheads = value('costs.monthlyOverheads')
    const rawMaterialBudget = parsed.has('costs.rawMaterials') ? value('costs.rawMaterials') : null

    const monthlyRevenue = customersPerDay * averageOrderValue * operatingDays
    const monthlyStaffCost = employeeCount * averageSalary
    const monthlyVariableCost = monthlyRevenue * foodCostPercentage / 100
    const monthlyFixedCost = monthlyRent + monthlyStaffCost + deliveryFees + monthlyOverheads
    const totalMonthlyCost = monthlyVariableCost + monthlyFixedCost
    const monthlyProfit = monthlyRevenue - monthlyVariableCost - monthlyFixedCost
    const profitMargin = monthlyRevenue > 0 ? monthlyProfit / monthlyRevenue * 100 : null
    const contributionPerCustomer = averageOrderValue * (1 - foodCostPercentage / 100)
    const breakEvenCustomers = contributionPerCustomer > 0 ? monthlyFixedCost / contributionPerCustomer : null
    const breakEvenCustomersPerDay = breakEvenCustomers === null ? null : breakEvenCustomers / operatingDays

    const breakEvenMonths = initialInvestment === 0 || monthlyProfit <= 0
        ? null
        : initialInvestment / monthlyProfit
    const paybackStatus = initialInvestment === 0
        ? 'no-investment'
        : monthlyProfit <= 0
            ? 'not-profitable'
            : 'estimated'

    const operatingHours = getOperatingHours(operations.operatingHours).hours
    const seatingCapacity = value('operations.seatingCapacity', null)
    const seatTurnsPerHour = value('operations.seatTurnsPerHour', null)
    const hasCapacityEstimate = operatingHours !== null && seatingCapacity > 0 && seatTurnsPerHour > 0
    const dailyCustomerCapacity = hasCapacityEstimate
        ? seatingCapacity * operatingHours * seatTurnsPerHour
        : null
    const capacityUtilization = dailyCustomerCapacity > 0
        ? customersPerDay / dailyCustomerCapacity * 100
        : null

    const dailyRevenue = monthlyRevenue / operatingDays
    const dailyProfit = monthlyProfit / operatingDays
    const operatingCostRatio = monthlyRevenue > 0
        ? (monthlyVariableCost + monthlyFixedCost) / monthlyRevenue * 100
        : null
    const rentToRevenueRatio = monthlyRevenue > 0 ? monthlyRent / monthlyRevenue * 100 : null
    const rawMaterialBudgetVariance = rawMaterialBudget === null ? null : rawMaterialBudget - monthlyVariableCost
    const estimatedDeliverySales = monthlyRevenue * deliveryShare
    const deliveryFeeRatio = estimatedDeliverySales > 0 ? deliveryFees / estimatedDeliverySales * 100 : null

    const scoreComponents = []
    let viabilityScore = null
    if (profitMargin !== null) {
        const { maximumPoints, offset, multiplier } = MODEL_RULES.score.margin
        const marginScore = clamp((profitMargin + offset) * multiplier, 0, maximumPoints)
        scoreComponents.push({
            name: 'Profit margin',
            points: marginScore,
            maximumPoints,
        })
        const { maximumPoints: rentPoints } = MODEL_RULES.score.rent
        const rentScore = clamp(rentPoints - rentToRevenueRatio, 0, rentPoints)
        scoreComponents.push({
            name: 'Rent relative to revenue',
            points: rentScore,
            maximumPoints: rentPoints,
        })

        let capacityPenalty = 0
        if (hasCapacityEstimate) {
            const { maximumPenaltyPoints, penaltyAfterUtilization, penaltyPerPoint } = MODEL_RULES.score.capacity
            capacityPenalty = clamp(
                Math.max(0, capacityUtilization - penaltyAfterUtilization) * penaltyPerPoint,
                0,
                maximumPenaltyPoints,
            )
            scoreComponents.push({
                name: 'Capacity overload deduction',
                points: round(capacityPenalty),
                maximumPoints: maximumPenaltyPoints,
                isDeduction: true,
            })
        }

        const scoreBeforeCapacity = marginScore + rentScore
        const maximumBasePoints = MODEL_RULES.score.margin.maximumPoints + MODEL_RULES.score.rent.maximumPoints
        viabilityScore = Math.round(clamp((scoreBeforeCapacity - capacityPenalty) / maximumBasePoints * 100, 0, 100))
    }
    const viabilityLabel = viabilityScore === null
        ? 'Not enough data'
        : viabilityScore >= MODEL_RULES.score.labels.strong ? 'Strong'
            : viabilityScore >= MODEL_RULES.score.labels.promising ? 'Promising'
                : viabilityScore >= MODEL_RULES.score.labels.needsRefinement ? 'Needs refinement' : 'High risk'

    const recommendations = []
    if (monthlyProfit <= 0) recommendations.push('Projected monthly costs meet or exceed sales; review prices, sales volume, and costs.')
    if (rentToRevenueRatio !== null && rentToRevenueRatio > MODEL_RULES.recommendations.rentToRevenuePercent) {
        recommendations.push(`Rent is above the current ${MODEL_RULES.recommendations.rentToRevenuePercent}% planning threshold relative to revenue; review the rent estimate or sales forecast.`)
    }
    if (capacityUtilization !== null && capacityUtilization > MODEL_RULES.recommendations.capacityUtilizationPercent) {
        recommendations.push('Projected customers exceed estimated seating capacity; review seats, hours, or customer turns.')
    }
    if (rawMaterialBudget !== null && monthlyVariableCost > 0 &&
        Math.abs(rawMaterialBudgetVariance) > monthlyVariableCost * MODEL_RULES.recommendations.rawMaterialVarianceFraction) {
        const thresholdPercent = MODEL_RULES.recommendations.rawMaterialVarianceFraction * 100
        recommendations.push(`The raw-material budget differs from the food-cost estimate by more than ${thresholdPercent}%; reconcile the estimates.`)
    }
    if (recommendations.length === 0) recommendations.push('No threshold warnings were triggered. Validate assumptions with current quotes and operating data.')

    return {
        initialInvestment: round(initialInvestment),
        monthlyRevenue: round(monthlyRevenue),
        monthlyVariableCost: round(monthlyVariableCost),
        monthlyFixedCost: round(monthlyFixedCost),
        totalMonthlyCost: round(totalMonthlyCost),
        monthlyProfit: round(monthlyProfit),
        profitMargin: round(profitMargin),
        breakEvenCustomers: round(breakEvenCustomers),
        breakEvenCustomersPerDay: round(breakEvenCustomersPerDay),
        breakEvenMonths: round(breakEvenMonths),
        paybackStatus,
        dailyRevenue: round(dailyRevenue),
        dailyProfit: round(dailyProfit),
        monthlyStaffCost: round(monthlyStaffCost),
        operatingCostRatio: round(operatingCostRatio),
        rentToRevenueRatio: round(rentToRevenueRatio),
        rawMaterialBudget: round(rawMaterialBudget),
        rawMaterialBudgetVariance: round(rawMaterialBudgetVariance),
        operatingHours: round(operatingHours),
        dailyCustomerCapacity: round(dailyCustomerCapacity),
        capacityUtilization: round(capacityUtilization),
        estimatedDeliverySales: round(estimatedDeliverySales),
        deliverySalesShare: round(deliveryShare * 100),
        deliveryFeeRatio: round(deliveryFeeRatio),
        scoreComponents: scoreComponents.map((item) => ({
            ...item,
            points: round(item.points),
        })),
        viabilityScore,
        viabilityLabel,
        recommendations,
    }
}
