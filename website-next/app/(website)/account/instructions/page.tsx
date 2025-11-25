import { Metadata } from "next"
import { auth } from "@/auth"
import { getPayloadClient } from "@/lib/payload"
import { FileText, AlertCircle, Clock } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export const metadata: Metadata = {
  title: "Treatment Instructions - IVY Beauty & Spa",
}

export default async function InstructionsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const payload = await getPayloadClient()

  // 1. Fetch user's bookings to know which services they used
  const bookings = await payload.find({
    collection: 'bookings',
    where: {
      'customer.user': { equals: session.user.id }
    },
    depth: 1,
    limit: 100,
  })

  // 2. Extract Service IDs and Category IDs
  const serviceIds: string[] = []
  const categoryIds: string[] = []

  bookings.docs.forEach((b: any) => {
    if (typeof b.service === 'object' && b.service !== null) {
      serviceIds.push(b.service.id)
      if (b.service.category) {
        const catId = typeof b.service.category === 'object' ? b.service.category.id : b.service.category
        if (catId) categoryIds.push(catId)
      }
    } else if (typeof b.service === 'string') {
      serviceIds.push(b.service)
    }
  })
  
  const uniqueServiceIds = Array.from(new Set(serviceIds))
  const uniqueCategoryIds = Array.from(new Set(categoryIds))

  if (uniqueServiceIds.length === 0) {
     return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
        <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">Instructions</h2>
        <div className="text-center py-12 text-gray-500">
          No treatment history found. Instructions will appear here after your first booking.
        </div>
      </div>
     )
  }

  // 3. Fetch Instructions for these services OR categories
  const instructions = await payload.find({
    collection: 'treatment-instructions',
    where: {
      or: [
        {
          'service': { in: uniqueServiceIds }
        },
        {
          'category': { in: uniqueCategoryIds }
        }
      ]
    },
    depth: 1,
  })

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px]">
      <h2 className="text-2xl font-playfair font-bold text-ivy-text mb-6">Treatment Instructions</h2>
      
      {instructions.totalDocs === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No specific instructions found for your treatments.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Group by Type */}
          {['pre-treatment', 'after-care'].map((type) => {
             const typeInstructions = instructions.docs.filter((i: any) => i.type === type)
             if (typeInstructions.length === 0) return null

             return (
               <div key={type}>
                 <h3 className="font-montserrat font-bold text-lg text-ivy-primary mb-4 capitalize flex items-center gap-2">
                   {type === 'pre-treatment' ? <Clock className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                   {type.replace('-', ' ')} Instructions
                 </h3>
                 <Accordion type="single" collapsible className="w-full space-y-2">
                   {typeInstructions.map((instruction: any) => (
                     <AccordionItem key={instruction.id} value={instruction.id} className="border border-gray-200 rounded-lg px-4">
                       <AccordionTrigger className="font-medium text-gray-800 hover:text-ivy-primary hover:no-underline py-4">
                         {instruction.title}
                       </AccordionTrigger>
                       <AccordionContent className="pt-2 pb-4 text-gray-600 space-y-4">
                         {instruction.description_text && (
                           <p>{instruction.description_text}</p>
                         )}

                         {instruction.instructions && instruction.instructions.length > 0 && (
                           <div className="space-y-3 mt-4">
                             {instruction.instructions.map((step: any, idx: number) => (
                               <div key={idx} className="flex gap-3 bg-gray-50 p-3 rounded-md">
                                 {step.timeline && (
                                   <span className="font-bold text-ivy-primary text-sm min-w-[100px]">
                                     {step.timeline}
                                   </span>
                                 )}
                                 <span className="text-sm">{step.content_text}</span>
                               </div>
                             ))}
                           </div>
                         )}

                         {instruction.emergencyContact_text && (
                           <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-lg flex gap-3 text-red-800">
                             <AlertCircle className="w-5 h-5 flex-shrink-0" />
                             <div className="text-sm">
                               <p className="font-bold mb-1">Emergency Contact</p>
                               <p>{instruction.emergencyContact_text}</p>
                             </div>
                           </div>
                         )}
                       </AccordionContent>
                     </AccordionItem>
                   ))}
                 </Accordion>
               </div>
             )
          })}
        </div>
      )}
    </div>
  )
}
