import { CustomReportBuilder } from "@/src/modules/analytics/components/CustomReportBuilder"

export default function CustomReportPage() {
    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold font-playfair text-ivy-primary">Custom Reports</h1>
                <p className="text-gray-500">Build your own reports by selecting metrics and dimensions</p>
            </div>

            <CustomReportBuilder />
        </div>
    )
}
