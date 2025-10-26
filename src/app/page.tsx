import { auth0 } from "@/lib/auth0"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"

const Index = async () => {
  const session = await auth0.getSession()
  if (session) {
    redirect("/chat")
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50'>
      <div className='w-full max-w-md mx-auto px-4'>
        <Card className='backdrop-blur-lg border-0 shadow-xl'>
          <CardContent className='p-10 text-center'>
            <h1 className='text-4xl font-bold text-gray-900 mb-4'>
              Welcome to{" "}
              <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
                AI Chat
              </span>
            </h1>

            <p className='text-gray-600 text-lg mb-8'>
              Connect your Gmail and start talking to AI instantly
            </p>

            <a
              href='/api/auth/login'
              className='block w-full font-semibold bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-xl transition-all duration-300 hover:scale-[1.02] rounded-lg px-8 py-4'
            >
              Connect with Gmail
            </a>

            <p className='text-xs text-gray-500 mt-6'>
              Secure authentication powered by Auth0
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Index