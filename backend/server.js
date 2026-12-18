import express from 'express'
import pool from './db.js'

const app = express()

const PORT = 5000

const clamp = (value, minimum, maximum) =>
    Math.min(Math.max(value, minimum), maximum)

const hoursBetween = (open, close) => {
    if (!open || !close) return 0

    const toMinutes = (time) => {
        const [hours, minutes] = time.split(':').map(Number)
        return Number.isFinite(hours) && Number.isFinite(minutes)
            ? hours * 60 + minutes
            : 0
    }

    const openingMinutes = toMinutes(open)
    const closingMinutes = toMinutes(close)
    const duration = closingMinutes - openingMinutes

    return duration > 0 ? duration / 60 : (duration + 1440) / 60
}

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204)
  }

  next()
})

app.use(express.json())

app.get('/api/test', (req, res) => {
    res.json({
        message: 'Brewlytics backend connected'
    })
})

app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()')

        res.json({
            message: 'PostgreSQL connected successfully',
            time: result.rows[0].now
        })
    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'PostgreSQL connection failed'
        })
    }
})

// app.post('/api/analyze', async (req, res) => {
//     try {
//         const data = req.body

         //console.log('Analysis received:', data)
//         console.log(JSON.stringify(data, null, 2))

//         res.json({
//             message: 'Analysis data received successfully',
//             data: data
//         })
//     } catch (error) {
//         console.error(error)

//         res.status(500).json({
//             message: 'Analysis failed'
//         })
//     }
// })


app.post('/api/analyze', async (req, res) => {
    try {
        const data = req.body

        // -----------------------------
        // 1. READ FORM DATA
        // -----------------------------

        const location = data.location || {}
        const cafeSetup = data.operations || data.cafeSetup || {}
        const staff = data.operations || data.staff || {}
        const menuPricing = data.sales || data.menuPricing || {}
        const equipment = data.costs || data.equipment || {}
        const operatingCosts = data.costs || data.operatingCosts || {}
        const market = data.sales || data.market || {}

        // -----------------------------
        // 2. CONVERT INPUTS TO NUMBERS
        // -----------------------------

        const operatingDays =
            Number(cafeSetup.operatingDays) || 0

        const customersPerDay =
            Number(menuPricing.customersPerDay) || 0

        const averageOrderValue =
            Number(menuPricing.averageOrderValue) || 0

        const employees =
            Number(staff.employeeCount) || 0

        const averageSalary =
            Number(staff.averageSalary) || 0

        const monthlyRent =
            Number(location.rent) || 0

        const rawMaterials =
            Number(operatingCosts.rawMaterials) || 0

        const utilities =
            Number(operatingCosts.utilities) || 0

        const marketing =
            Number(operatingCosts.marketing) || 0

        const deliveryFees =
            Number(menuPricing.deliveryFees ?? operatingCosts.deliveryFees) || 0

        const softwareSubscriptions =
            Number(operatingCosts.softwareSubscriptions) || 0

        const maintenance =
            Number(operatingCosts.maintenance) || 0

        const miscellaneous =
            Number(operatingCosts.miscellaneous) || 0

        const otherMonthlyCosts =
            Number(operatingCosts.monthlyOverheads ?? operatingCosts.otherMonthlyCosts) || 0

        // -----------------------------
        // 3. INITIAL INVESTMENT
        // -----------------------------

        const coffeeEquipment =
            Number(equipment.initialInvestment ?? equipment.coffeeEquipment) || 0

        const kitchenEquipment =
            Number(equipment.kitchenEquipment) || 0

        const furnitureSeating =
            Number(equipment.furnitureSeating) || 0

        const interiorDecor =
            Number(equipment.interiorDecor) || 0

        const posTechnology =
            Number(equipment.posTechnology) || 0

        const otherSetupCosts =
            Number(equipment.otherSetupCosts) || 0

        const initialInvestment =
            coffeeEquipment +
            kitchenEquipment +
            furnitureSeating +
            interiorDecor +
            posTechnology +
            otherSetupCosts

        // -----------------------------
        // 4. MONTHLY REVENUE
        // -----------------------------

        const monthlyRevenue =
            customersPerDay *
            averageOrderValue *
            operatingDays

        // -----------------------------
        // 5. STAFF COST
        // -----------------------------

        const monthlyStaffCost =
            employees * averageSalary

        // -----------------------------
        // 6. MONTHLY FIXED COST
        // -----------------------------

        const monthlyFixedCost =
            monthlyRent +
            monthlyStaffCost +
            utilities +
            marketing +
            deliveryFees +
            softwareSubscriptions +
            maintenance +
            miscellaneous +
            otherMonthlyCosts

        // -----------------------------
        // 7. VARIABLE COST
        // -----------------------------

        const foodCostPercentage =
            Number(menuPricing.foodCostPercentage) || 30

        const monthlyVariableCost =
            monthlyRevenue *
            (foodCostPercentage / 100)

        // -----------------------------
        // 8. MONTHLY PROFIT
        // -----------------------------

        const monthlyProfit =
            monthlyRevenue -
            monthlyVariableCost -
            monthlyFixedCost

        // -----------------------------
        // 9. PROFIT MARGIN
        // -----------------------------

        const profitMargin =
            monthlyRevenue > 0
                ? (monthlyProfit / monthlyRevenue) * 100
                : 0

        // -----------------------------
        // 10. BREAK-EVEN CUSTOMERS
        // -----------------------------

        const contributionPerCustomer =
            averageOrderValue *
            (1 - foodCostPercentage / 100)

        const breakEvenCustomers =
            contributionPerCustomer > 0
                ? monthlyFixedCost /
                  contributionPerCustomer
                : 0

        // -----------------------------
        // 11. BREAK-EVEN MONTHS
        // -----------------------------

        const breakEvenMonths =
            monthlyProfit > 0
                ? initialInvestment / monthlyProfit
                : 0

        // -----------------------------
        // 12. DAILY & COST INSIGHTS
        // -----------------------------

        const dailyRevenue =
            operatingDays > 0
                ? monthlyRevenue / operatingDays
                : 0

        const dailyProfit =
            operatingDays > 0
                ? monthlyProfit / operatingDays
                : 0

        const breakEvenCustomersPerDay =
            operatingDays > 0
                ? breakEvenCustomers / operatingDays
                : 0

        const operatingCostRatio =
            monthlyRevenue > 0
                ? ((monthlyVariableCost + monthlyFixedCost) / monthlyRevenue) * 100
                : 0

        const rentToRevenueRatio =
            monthlyRevenue > 0
                ? (monthlyRent / monthlyRevenue) * 100
                : 0

        // -----------------------------
        // 13. PLANNING INSIGHTS
        // -----------------------------

        // Food cost percentage remains the source of truth for profit, while
        // the raw-material budget is shown as a planning variance. This avoids
        // charging ingredient costs twice.
        const rawMaterialBudgetVariance =
            rawMaterials - monthlyVariableCost

        const operatingHours = hoursBetween(
            cafeSetup.operatingHours?.open,
            cafeSetup.operatingHours?.close
        )

        const seatingCapacity =
            Number(cafeSetup.seatingCapacity) || 0

        // A conservative 0.5 seat turns per hour is used as a capacity check,
        // not as a replacement for the user's customers-per-day forecast.
        const dailyCustomerCapacity =
            operatingHours > 0 && seatingCapacity > 0
                ? seatingCapacity * operatingHours * 0.5
                : 0

        const capacityUtilization =
            dailyCustomerCapacity > 0
                ? (customersPerDay / dailyCustomerCapacity) * 100
                : 0

        const deliveryShareByChoice = {
            'No delivery': 0,
            'Yes — small share of sales': 0.15,
            'Yes — significant share of sales': 0.35
        }

        const estimatedDeliveryShare =
            deliveryShareByChoice[menuPricing.deliverySales] || 0

        const estimatedDeliverySales =
            monthlyRevenue * estimatedDeliveryShare

        const deliveryFeeRatio =
            estimatedDeliverySales > 0
                ? (deliveryFees / estimatedDeliverySales) * 100
                : 0

        const demandScore = {
            Low: 5,
            Moderate: 12,
            High: 18,
            'Very high': 20
        }[market.expectedDemand] || 10

        const competitionScore = {
            Low: 15,
            Moderate: 10,
            High: 5,
            'Very high': 0
        }[market.competitivePressure] || 8

        const marginScore = clamp((profitMargin + 20) * 0.6, 0, 30)
        const rentScore = clamp(20 - rentToRevenueRatio, 0, 20)
        const capacityScore = dailyCustomerCapacity === 0
            ? 8
            : clamp(15 - Math.max(0, capacityUtilization - 100) * 0.3, 0, 15)
        const viabilityScore = Math.round(
            marginScore + rentScore + demandScore + competitionScore + capacityScore
        )

        const viabilityLabel =
            viabilityScore >= 70 ? 'Strong' :
            viabilityScore >= 50 ? 'Promising' :
            viabilityScore >= 30 ? 'Needs refinement' : 'High risk'

        const recommendations = []

        if (monthlyProfit <= 0) {
            recommendations.push('Increase sales, reduce costs, or revisit pricing before committing.')
        }
        if (rentToRevenueRatio > 15) {
            recommendations.push('Rent is high relative to revenue; try to keep it closer to 10–15% of sales.')
        }
        if (dailyCustomerCapacity > 0 && capacityUtilization > 100) {
            recommendations.push('Your customer forecast exceeds the estimated seating capacity; add seating, hours, or faster table turns.')
        }
        if (rawMaterials > 0 && Math.abs(rawMaterialBudgetVariance) > monthlyVariableCost * 0.1) {
            recommendations.push('Your raw-material budget differs materially from the food-cost estimate; reconcile the two before launch.')
        }
        if (recommendations.length === 0) {
            recommendations.push('The current plan is internally consistent. Validate it with local quotes and actual footfall before launch.')
        }

        // -----------------------------
        // RETURN CALCULATIONS
        // -----------------------------

        res.json({
            message: 'Analysis calculated successfully',

            calculations: {
                initialInvestment: Number(initialInvestment.toFixed(2)),
                monthlyRevenue: Number(monthlyRevenue.toFixed(2)),
                monthlyVariableCost: Number(monthlyVariableCost.toFixed(2)),
                monthlyFixedCost: Number(monthlyFixedCost.toFixed(2)),
                monthlyProfit: Number(monthlyProfit.toFixed(2)),
                profitMargin: Number(profitMargin.toFixed(2)),
                breakEvenCustomers: Number(breakEvenCustomers.toFixed(2)),
                breakEvenMonths: Number(breakEvenMonths.toFixed(2)),
                dailyRevenue: Number(dailyRevenue.toFixed(2)),
                dailyProfit: Number(dailyProfit.toFixed(2)),
                breakEvenCustomersPerDay: Number(breakEvenCustomersPerDay.toFixed(2)),
                monthlyStaffCost: Number(monthlyStaffCost.toFixed(2)),
                operatingCostRatio: Number(operatingCostRatio.toFixed(2)),
                rentToRevenueRatio: Number(rentToRevenueRatio.toFixed(2)),
                rawMaterialBudget: Number(rawMaterials.toFixed(2)),
                rawMaterialBudgetVariance: Number(rawMaterialBudgetVariance.toFixed(2)),
                operatingHours: Number(operatingHours.toFixed(2)),
                dailyCustomerCapacity: Number(dailyCustomerCapacity.toFixed(2)),
                capacityUtilization: Number(capacityUtilization.toFixed(2)),
                estimatedDeliverySales: Number(estimatedDeliverySales.toFixed(2)),
                deliveryFeeRatio: Number(deliveryFeeRatio.toFixed(2)),
                viabilityScore,
                viabilityLabel,
                recommendations
            },

            inputData: data
        })

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Analysis failed'
        })
    }
})


app.get('/api/locations', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM locations')

        res.json(result.rows)
    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: 'Failed to fetch locations'
        })
    }
})


app.listen(PORT, () => {
    console.log(`Brewlytics backend running on port ${PORT}`)
})
