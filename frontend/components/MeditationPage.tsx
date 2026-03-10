'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Play, Pause, Volume2, VolumeX, Loader2 } from 'lucide-react'
import { generateMeditation } from '@/lib/api'

const emotions = [
  'Anxious', 'Stressed', 'Sad', 'Tired', 'Overwhelmed', 'Calm', 'Happy', 'Grateful'
]

// Hardcoded meditation scripts for instant response
const meditationScripts: Record<string, string> = {
  'Anxious': `Take a deep breath in... and slowly release. 
  
Feel your body settle into this moment. Notice the weight of your body against the surface beneath you. You are safe. You are here. You are enough.

As you breathe in, imagine drawing in calm, peaceful energy. As you breathe out, release the worry and tension. With each breath, feel your nervous system beginning to settle.

Your anxiety is trying to protect you, but right now, in this moment, you are safe. Notice five things you can see around you. Four things you can touch. Three things you can hear. Two things you can smell. One thing you can taste.

You've navigated difficult moments before, and you will navigate this one too. Breathe in courage. Breathe out fear. You are stronger than your anxiety. You are more than your worries. 

Continue breathing steadily, feeling yourself return to center, to peace, to the present moment.`,

  'Stressed': `Let's begin by taking a moment to pause. Close your eyes if you feel comfortable, or soften your gaze.

Take a deep breath in through your nose for four counts... Hold for four... Release through your mouth for six counts. Feel the tension beginning to melt away.

Your body has been working so hard, carrying so much. It's time to give yourself permission to rest, even if just for these few moments.

Scan your body from head to toe. Where are you holding stress? Your jaw? Your shoulders? Your stomach? As you notice each area, consciously relax it. Unclench your jaw. Drop your shoulders. Soften your belly.

You don't have to solve everything right now. In this moment, your only job is to breathe. To be present. To give yourself the gift of stillness.

Imagine stress as dark smoke leaving your body with each exhale. See it dissipating into the air, no longer a part of you. With each inhale, breathe in light, energy, and peace.

You are doing your best, and your best is enough. Continue to breathe, finding your calm center within the storm.`,

  'Sad': `Welcome, dear one. It's okay to feel sad. Your feelings are valid, and you don't have to hide them here.

Take a gentle breath in, acknowledging your sadness without judgment. Breathe out, offering yourself compassion. You deserve kindness, especially from yourself.

Place your hand on your heart. Feel its steady beat - proof that you're alive, that you're here, that you matter. Say to yourself: "I am allowed to feel sad. I am allowed to heal at my own pace."

Sadness is not weakness; it's a sign that something mattered to you. It's proof of your capacity to love, to care, to connect. Honor this feeling, knowing it won't last forever.

Imagine wrapping yourself in a warm, gentle light - the color of sunset, soft and healing. This light holds you, supports you, reminds you that brighter days are coming.

You have survived every difficult day before this one. Your track record for getting through hard times is 100%. This moment of sadness is temporary, but your strength is constant.

Breathe in self-compassion. Breathe out self-judgment. You are exactly where you need to be. Keep breathing, keep feeling, keep going. Tomorrow is a new day.`,

  'Tired': `You've been working so hard, and your body is asking for rest. Let's give it what it needs.

Settle into a comfortable position. Let your body become heavy, releasing all effort. There's nowhere you need to be, nothing you need to do. Just rest.

Take a slow, deep breath in, filling your lungs completely. Hold for a moment. Then exhale fully, releasing any remaining tension. Feel yourself sinking deeper into relaxation.

Scan your body from your toes upward. Notice where you're holding tiredness - heavy eyelids, tight shoulders, weary muscles. As you notice each area, imagine sending warm, healing energy there. Give each part of your body permission to rest.

Your exhaustion is real. You're not being lazy; you're being human. Rest is not something you have to earn - it's something you deserve simply because you exist.

Imagine lying in a field of soft grass under a gentle sun. Feel the earth supporting you completely. You don't have to hold yourself up. You can let go. You can rest.

With each breath, feel your energy reserves quietly replenishing. Like a phone charging, you're restoring yourself. It's okay to rest. It's okay to take your time. Your body knows what it needs, and it's asking you to listen.

Continue breathing softly, letting rest wash over you like gentle waves, bringing renewal with each breath.`,

  'Overwhelmed': `Right now, I want you to know: you don't have to do everything. You don't even have to do anything. Just be here, just breathe.

Take one deep breath with me. In... and out. That's all. That's enough. You're doing it perfectly.

When we feel overwhelmed, our world gets too big, too fast, too much. So let's make it smaller. Right now, your only concern is this breath. This single moment. Nothing else exists but right now.

Count with me as you breathe: Inhale, 2, 3, 4. Hold, 2, 3, 4. Exhale, 2, 3, 4, 5, 6. Feel your nervous system calming with each counted breath.

You cannot do everything at once, and you were never meant to. You're just one person, doing your best, and your best is always enough - even when it doesn't feel like it.

Imagine all your tasks and worries as papers scattered on a desk. Now, in your mind, gather them into a neat pile and set them aside. They'll still be there when you're ready, but right now, they don't need your attention. Right now, you get to rest.

Repeat to yourself: "One thing at a time. One breath at a time. One moment at a time." This is how mountains are climbed. This is how hard things get done. One small step at a time.

You are stronger than you feel right now. This overwhelming feeling will pass. Keep breathing. You're going to be okay.`,

  'Calm': `You've found your way to calm, and that's beautiful. Let's deepen this peaceful state together.

Continue breathing naturally, noticing how your body already feels at ease. Your shoulders are relaxed. Your face is soft. Your breath flows effortlessly. Feel this natural state of peace.

Imagine yourself by a still lake at dawn. The water is like glass, perfectly reflecting the sky. Not a ripple disturbs its surface. You are this lake - calm, clear, serene, reflecting the beauty of the world without being disturbed by it.

As you breathe, imagine roots growing from your body down into the earth, anchoring you in this peaceful state. Nothing can shake you from your center. You are grounded, balanced, at peace.

This calm is not fragile; it's strong. It's not temporary; it's always available to you. You can return to this feeling anytime by simply taking a breath and remembering this moment.

Notice the stillness between thoughts, the quiet space where peace lives. Rest in this space. Let it expand with each breath until it fills your entire being.

You are calm. You are centered. You are exactly where you need to be. Carry this peace with you as you move through your day, knowing it's always here, waiting for your return.`,

  'Happy': `What a gift to feel happy! Let's amplify this beautiful feeling and spread it through your entire being.

Take a deep breath in, drawing in this joy. Feel it sparkle and fizz inside you like champagne bubbles. Exhale with a gentle smile, letting happiness radiate from you.

Think of something specific that makes you happy right now - it could be big or small. Really feel it. Let that feeling grow bigger and brighter with each breath.

Place your hands on your heart. Feel how your happiness creates actual physical sensations - maybe warmth, maybe lightness, maybe an urge to smile or laugh. This is your body celebrating life!

Imagine your happiness as golden light starting at your heart and spreading through your chest, down your arms, up to your head, down through your belly and legs. Let every cell of your body glow with this joyful energy.

Gratitude and happiness are best friends. Think of three things you're grateful for right now. Feel how gratitude deepens your happiness, making it richer and more meaningful.

This feeling - remember it. Memorize how it feels in your body. When harder days come (and they will), you can return to this memory and know that happiness is always possible, always waiting for you to return.

Keep breathing in joy. Keep smiling. You deserve all the happiness in the world. Let yourself fully feel it, fully be it, fully celebrate it. This is what it means to be alive!`,

  'Grateful': `Let's bask in the warmth of gratitude together. This is one of the most powerful emotions we can experience.

Take a breath and bring to mind one thing you're grateful for right now. It can be as simple as the air you're breathing, the device you're using, or the moment of peace you've carved out for yourself. Feel appreciation rising in your chest.

Gratitude transforms everything. It turns what we have into enough, and more. It turns denial into acceptance, chaos into order, confusion into clarity. Right now, you are tapping into one of the universe's most powerful forces.

Think of three people who have positively influenced your life. Picture their faces. Feel the warmth of their presence. Silently thank them, sending them love and appreciation. Feel how expressing gratitude, even silently, fills you with warmth.

Now, offer gratitude to yourself. Thank your body for carrying you through each day. Thank your mind for its creativity and problem-solving. Thank your heart for its capacity to feel and love. You deserve your own appreciation.

Look around your life and notice all the small miracles: running water, food available when you're hungry, a place to rest, people who care, moments of beauty, opportunities to learn and grow. Each is a gift.

Place your hand on your heart and say: "Thank you. Thank you for this life, for this moment, for this breath. Thank you for all that I have and all that I am."

Carry this gratitude with you. It will light your way through any darkness. It will remind you, always, that life - despite its challenges - is a precious gift. And you are worthy of receiving it.`
}

export default function MeditationPage() {
  const [selectedEmotion, setSelectedEmotion] = useState('')
  const [meditationScript, setMeditationScript] = useState('')
  const [loading, setLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  const generateScript = async (emotion: string) => {
    setSelectedEmotion(emotion)
    setLoading(true)
    setMeditationScript('')

    // Use hardcoded script immediately for better UX
    const hardcodedScript = meditationScripts[emotion]
    if (hardcodedScript) {
      // Simulate a brief loading for better UX
      setTimeout(() => {
        setMeditationScript(hardcodedScript)
        setLoading(false)
      }, 800)
      return
    }

    // Fallback to API if no hardcoded script exists
    try {
      const data = await generateMeditation(emotion, 'anonymous')
      setMeditationScript(data.script)
    } catch (error) {
      console.error('Failed to generate meditation:', error)
      setMeditationScript(hardcodedScript || 'Take a deep breath and relax. You are safe and calm.')
    } finally {
      setLoading(false)
    }
  }

  const togglePlay = () => {
    if (!meditationScript) return

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      const utterance = new SpeechSynthesisUtterance(meditationScript)
      utterance.rate = 0.8
      utterance.pitch = 1.0
      utterance.volume = isMuted ? 0 : 1
      utterance.onend = () => setIsPlaying(false)
      window.speechSynthesis.speak(utterance)
      setIsPlaying(true)
    }
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
          Guided Meditation
        </h2>
        <p className="text-gray-600">
          AI-generated meditations personalized to your emotional state
        </p>
      </motion.div>

      {/* Emotion Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8"
      >
        <h3 className="text-xl font-semibold mb-4 flex items-center text-gray-900">
          <Sparkles className="w-5 h-5 mr-2 text-primary-600" />
          How are you feeling right now?
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {emotions.map((emotion) => (
            <button
              key={emotion}
              onClick={() => generateScript(emotion)}
              disabled={loading}
              className={`px-4 py-3 rounded-xl font-medium transition-all ${
                selectedEmotion === emotion
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {emotion}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200"
        >
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">
            Creating your personalized meditation...
          </p>
        </motion.div>
      )}

      {/* Meditation Display */}
      <AnimatePresence>
        {meditationScript && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* Header with Controls */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6">
              <h3 className="text-2xl font-semibold text-white mb-4">
                Meditation for {selectedEmotion}
              </h3>
              <div className="flex items-center space-x-4">
                <button
                  onClick={togglePlay}
                  className="w-14 h-14 bg-white text-primary-600 rounded-full flex items-center justify-center hover:shadow-lg transition-all"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" fill="currentColor" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" fill="currentColor" />
                  )}
                </button>
                <button
                  onClick={toggleMute}
                  className="w-10 h-10 bg-white/20 text-white rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <div className="flex-1">
                  <p className="text-white text-sm">
                    {isPlaying ? 'Playing...' : 'Press play to begin'}
                  </p>
                  <p className="text-white/70 text-xs">Duration: 2-3 minutes</p>
                </div>
              </div>
            </div>

            {/* Script Content */}
            <div className="p-8 bg-white dark:bg-gray-800">
              <div className="prose dark:prose-invert max-w-none">
                {meditationScript.split('\n\n').map((paragraph, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="mb-4 text-gray-700 leading-relaxed"
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>
            </div>

            {/* Background Animation */}
            <div className="relative h-32 bg-gradient-to-b from-transparent to-gray-100 overflow-hidden">
              {isPlaying && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center space-x-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-primary-400"
                      animate={{
                        height: ['20px', '60px', '20px'],
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        delay: i * 0.1,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!meditationScript && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-12 text-center"
        >
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">            <Sparkles className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-2xl font-semibold mb-3 text-gray-900">Find Your Calm</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Select your current emotion above, and I'll create a personalized meditation to help you feel better.
          </p>
        </motion.div>
      )}
    </div>
  )
}
