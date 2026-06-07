import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Webcam from 'react-webcam';
import AIAgent from '../components/AIAgent';
import BehaviorPanel from '../components/BehaviorPanel';
import '../components/AIAgent.css';
import {
    startSession,
    completeSession,
    saveResult,
    getQuestionsByCategory,
    evaluateAnswer,
    analyzeBehavior
} from '../services/api';

const Interview = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const userId = user?.userId;
    const category = location.state?.category || 'Java';

    const [step, setStep] = useState('setup');
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [sessionId, setSessionId] = useState(null);
    const [timer, setTimer] = useState(60);
    const [difficulty, setDifficulty] = useState('Easy');
    const [company, setCompany] = useState('TCS');
    const [questionCount, setQuestionCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [score, setScore] = useState(0);
    const [evaluations, setEvaluations] = useState([]);
    const [evaluating, setEvaluating] = useState(false);
    const [evalProgress, setEvalProgress] = useState(0);
    const [evalTotal, setEvalTotal] = useState(0);

    // Voice states
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voiceSupported, setVoiceSupported] = useState(false);
    const [aiStatus, setAiStatus] = useState('');
    const recognitionRef = useRef(null);
    const isListeningRef = useRef(false);

    // Behavior states
    const [behaviors, setBehaviors] = useState([]);
    const [currentTip, setCurrentTip] = useState('');
    const [behaviorReport, setBehaviorReport] = useState(null);
    const webcamRef = useRef(null);
    const behaviorIntervalRef = useRef(null);
    const isSpeakingRef = useRef(false);
    const isListeningBehaviorRef = useRef(false);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window ||
            'SpeechRecognition' in window) {
            setVoiceSupported(true);
        }
    }, []);

    useEffect(() => {
        isListeningRef.current = isListening;
        isListeningBehaviorRef.current = isListening;
    }, [isListening]);

    useEffect(() => {
        isSpeakingRef.current = isSpeaking;
    }, [isSpeaking]);

    useEffect(() => {
        if (step !== 'interview') return;
        if (timer === 0) {
            handleNext();
            return;
        }
        const interval = setInterval(() => {
            setTimer(prev => prev - 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [timer, step]);

    // Start behavior analysis every 15 seconds
    useEffect(() => {
        if (step === 'interview') {
            // First analysis after 10 seconds
            const firstTimeout = setTimeout(() => {
                captureAndAnalyze();
            }, 10000);

            // Then every 15 seconds
            behaviorIntervalRef.current =
                setInterval(() => {
                    captureAndAnalyze();
                }, 15000);

            return () => {
                clearTimeout(firstTimeout);
                if (behaviorIntervalRef.current) {
                    clearInterval(
                        behaviorIntervalRef.current);
                }
            };
        }
    }, [step, currentIndex]);

    // Capture and analyze behavior
    const captureAndAnalyze = async () => {
        try {
            if (!webcamRef.current) return;
            if (step !== 'interview') return;

            const screenshot =
                webcamRef.current.getScreenshot({
                    width: 640,
                    height: 480
                });

            if (!screenshot) {
                console.log('No screenshot captured');
                return;
            }

            // Clean base64 image
            const base64Image = screenshot
                .replace('data:image/jpeg;base64,', '')
                .replace('data:image/png;base64,', '')
                .replaceAll('\\s', '')
                .trim();

            if (!base64Image ||
                base64Image.length < 100) {
                console.log('Invalid image data');
                return;
            }

            const currentQuestion =
                questions[currentIndex];
            if (!currentQuestion) return;

            console.log('Analyzing behavior...');

            const res = await analyzeBehavior(
                base64Image,
                currentQuestion.questionText
            );

            const behaviorData = res.data;
            console.log('Behavior data:', behaviorData);

            if (behaviorData) {
                setBehaviors(prev => [
                    ...prev, behaviorData
                ]);

                if (behaviorData.tip) {
                    setCurrentTip(behaviorData.tip);

                    // Speak tip only when not busy
                    if (!isSpeakingRef.current &&
                        !isListeningBehaviorRef.current) {
                        speak(behaviorData.tip);
                    }

                    // Clear tip after 8 seconds
                    setTimeout(() => {
                        setCurrentTip('');
                    }, 8000);
                }
            }

        } catch (err) {
            console.log('Behavior error:', err);
        }
    };

    // Calculate behavior report
    const calculateBehaviorReport = () => {
        if (behaviors.length === 0) return null;

        const avgEyeContact = Math.round(
            behaviors.reduce((sum, b) =>
                sum + (b.eyeContact || 70), 0) /
            behaviors.length
        );

        const avgPosture = Math.round(
            behaviors.reduce((sum, b) =>
                sum + (b.posture || 70), 0) /
            behaviors.length
        );

        const avgConfidence = Math.round(
            behaviors.reduce((sum, b) =>
                sum + (b.confidence || 70), 0) /
            behaviors.length
        );

        const nervousnessCount = {
            Low: 0, Medium: 0, High: 0
        };
        behaviors.forEach(b => {
            const n = b.nervousness || 'Low';
            nervousnessCount[n] =
                (nervousnessCount[n] || 0) + 1;
        });

        const dominantNervousness =
            Object.keys(nervousnessCount)
                .reduce((a, b) =>
                    nervousnessCount[a] >
                    nervousnessCount[b] ? a : b
                );

        const behaviorScore = Math.round(
            (avgEyeContact +
             avgPosture +
             avgConfidence) / 3
        );

        return {
            eyeContact: avgEyeContact,
            posture: avgPosture,
            confidence: avgConfidence,
            nervousness: dominantNervousness,
            behaviorScore,
            tips: behaviors
                .map(b => b.tip)
                .filter(Boolean)
        };
    };

    // AI Speaks
    const speak = (text) => {
        return new Promise((resolve) => {
            window.speechSynthesis.cancel();
            const utterance =
                new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;

            const voices =
                window.speechSynthesis.getVoices();
            const englishVoice = voices.find(v =>
                v.lang === 'en-US' &&
                v.name.includes('Google')
            ) || voices.find(v =>
                v.lang === 'en-US'
            );

            if (englishVoice) {
                utterance.voice = englishVoice;
            }

            utterance.onstart = () => {
                setIsSpeaking(true);
                isSpeakingRef.current = true;
            };
            utterance.onend = () => {
                setIsSpeaking(false);
                isSpeakingRef.current = false;
                resolve();
            };
            utterance.onerror = () => {
                setIsSpeaking(false);
                isSpeakingRef.current = false;
                resolve();
            };

            window.speechSynthesis.speak(utterance);
        });
    };

    // Start Listening
    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;

        let fullTranscript = '';

        recognition.onstart = () => {
            setIsListening(true);
            isListeningRef.current = true;
            isListeningBehaviorRef.current = true;
            setAiStatus('🎤 Listening... Speak now!');
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            for (let i = event.resultIndex;
                 i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    fullTranscript +=
                        event.results[i][0].transcript
                        + ' ';
                } else {
                    interimTranscript +=
                        event.results[i][0].transcript;
                }
            }
            const currentQuestion =
                questions[currentIndex];
            const displayText =
                fullTranscript + interimTranscript;
            handleAnswer(
                currentQuestion.id,
                displayText.trim()
            );
        };

        recognition.onerror = (event) => {
            console.log('Voice error:', event.error);
        };

        recognition.onend = () => {
            if (isListeningRef.current) {
                try {
                    recognition.start();
                } catch (e) {
                    console.log('Restart error:', e);
                }
            }
        };

        recognitionRef.current = recognition;
        try {
            recognition.start();
        } catch (e) {
            console.log('Start error:', e);
        }
    };

    // Stop Listening
    const stopListening = () => {
        isListeningRef.current = false;
        isListeningBehaviorRef.current = false;
        setIsListening(false);
        setAiStatus('✅ Answer recorded!');
        if (recognitionRef.current) {
            try {
                recognitionRef.current.onend = null;
                recognitionRef.current.stop();
            } catch (e) {
                console.log('Stop error:', e);
            }
            recognitionRef.current = null;
        }
    };

    const toggleVoice = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const askQuestion = async (question, index) => {
        setAiStatus('🤖 KIRI is speaking...');
        await speak(
            "Question " + (index + 1) + ". " +
            question.questionText
        );
        setAiStatus(
            '🎤 Click Start Speaking to answer!'
        );
    };

    // Start Interview
    const handleStartInterview = async () => {
        setLoading(true);
        try {
            const sessionRes = await startSession({
                userId: userId,
                category,
                difficulty,
                company
            });
            setSessionId(sessionRes.data.id);

            // Get questions for category
            const questionsRes = await
                getQuestionsByCategory(category);

            console.log('Category:', category);
            console.log('Questions found:',
                questionsRes.data.length);

            if (!questionsRes.data ||
                questionsRes.data.length === 0) {
                alert(
                    'No questions found for ' +
                    category +
                    '! Please add questions ' +
                    'for this category first.'
                );
                setLoading(false);
                return;
            }

            // Shuffle randomly
            const shuffled = [...questionsRes.data]
                .sort(() => Math.random() - 0.5)
                .slice(0, Math.min(
                    questionCount,
                    questionsRes.data.length
                ));

            console.log('Selected:',
                shuffled.length, 'questions');

            setQuestions(shuffled);
            setStep('interview');
            setTimer(60);
            setBehaviors([]);
            setCurrentTip('');

            // KIRI welcome
            await speak(
                "Welcome to your " + category +
                " interview. I am KIRI, your AI " +
                "interviewer. I will ask you " +
                shuffled.length + " questions. " +
                "I will also monitor your behavior " +
                "and give tips. Good luck!"
            );

            // First question
            await speak(
                "Question 1. " +
                shuffled[0].questionText
            );
            setAiStatus(
                '🎤 Click Start Speaking to answer!'
            );

        } catch (err) {
            console.log('Error starting:', err);
            alert(
                'Error starting interview! ' +
                'Check if Spring Boot is running.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId, answer) => {
        setAnswers(prev => ({
            ...prev, [questionId]: answer
        }));
    };

    // Next Question
    const handleNext = async () => {
        isListeningRef.current = false;
        isListeningBehaviorRef.current = false;
        setIsListening(false);

        if (recognitionRef.current) {
            try {
                recognitionRef.current.onend = null;
                recognitionRef.current.stop();
            } catch (e) {
                console.log('Stop error:', e);
            }
            recognitionRef.current = null;
        }
        window.speechSynthesis.cancel();

        if (currentIndex < questions.length - 1) {
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);
            setTimer(60);

            setAiStatus('🤖 KIRI is speaking...');
            await speak(
                "Thank you for your answer. " +
                "Next question. Question " +
                (nextIndex + 1) + ". " +
                questions[nextIndex].questionText
            );
            setAiStatus(
                '🎤 Click Start Speaking to answer!'
            );
        } else {
            setAiStatus('🤖 Interview completing...');
            await speak(
                "Thank you for completing " +
                "the interview. Please wait while " +
                "I evaluate your answers and behavior."
            );
            handleFinishInterview();
        }
    };

    // Finish Interview
    const handleFinishInterview = async () => {
        // Stop behavior analysis
        if (behaviorIntervalRef.current) {
            clearInterval(behaviorIntervalRef.current);
        }

        isListeningRef.current = false;
        isListeningBehaviorRef.current = false;
        setIsListening(false);

        if (recognitionRef.current) {
            try {
                recognitionRef.current.onend = null;
                recognitionRef.current.stop();
            } catch (e) {
                console.log('Stop error:', e);
            }
            recognitionRef.current = null;
        }
        window.speechSynthesis.cancel();

        // Calculate behavior report
        const report = calculateBehaviorReport();
        setBehaviorReport(report);

        setLoading(true);
        setEvaluating(true);
        setEvalProgress(0);

        try {
            let totalScore = 0;
            let evalResults = [];
            let answeredCount = 0;

            const answeredQuestions =
                questions.filter(q =>
                    answers[q.id] &&
                    answers[q.id].trim() !== ''
                );
            setEvalTotal(answeredQuestions.length);

            for (const question of answeredQuestions) {
                try {
                    await new Promise(resolve =>
                        setTimeout(resolve, 2000));

                    const evalRes = await evaluateAnswer(
                        question.questionText,
                        answers[question.id]
                    );
                    const evalData = evalRes.data;

                    totalScore += evalData.score || 50;
                    evalResults.push({
                        question: question.questionText,
                        answer: answers[question.id],
                        score: evalData.score || 50,
                        feedback: evalData.feedback ||
                            'Good attempt!',
                        strengths: evalData.strengths ||
                            'You attempted',
                        improvements:
                            evalData.improvements ||
                            'Add more details',
                        correct_answer:
                            evalData.correct_answer || '',
                        keywords_found:
                            evalData.keywords_found || '',
                        keywords_missed:
                            evalData.keywords_missed || ''
                    });
                    answeredCount++;
                    setEvalProgress(prev => prev + 1);

                } catch (err) {
                    console.log('Eval error:', err);
                    totalScore += 50;
                    evalResults.push({
                        question: question.questionText,
                        answer: answers[question.id],
                        score: 50,
                        feedback: 'Good attempt!',
                        strengths: 'You attempted',
                        improvements: 'Add more details',
                        correct_answer: '',
                        keywords_found: '',
                        keywords_missed: ''
                    });
                    answeredCount++;
                    setEvalProgress(prev => prev + 1);
                }
            }

            const avgScore = answeredCount > 0
                ? Math.round(totalScore / answeredCount)
                : 0;

            setScore(avgScore);
            setEvaluations(evalResults);

            await completeSession(sessionId, avgScore);
            await saveResult({
                userId: userId,
                sessionId,
                category,
                difficulty,
                company,
                totalQuestions: questions.length,
                correctAnswers: answeredCount,
                timeTaken: questions.length * 60
            });

            const behaviorScore =
                report?.behaviorScore || 70;
            const overallScore = Math.round(
                (avgScore + behaviorScore) / 2
            );

            await speak(
                "Your interview is complete! " +
                "Technical score " + avgScore +
                " percent. Behavior score " +
                behaviorScore + " percent. " +
                "Overall score " + overallScore +
                " percent. " +
                (overallScore >= 80
                    ? "Excellent performance!"
                    : overallScore >= 60
                    ? "Good job! Keep practicing."
                    : "Keep studying and try again!")
            );

            setStep('finished');

        } catch (err) {
            console.log('Error finishing:', err);
        } finally {
            setLoading(false);
            setEvaluating(false);
        }
    };

    const getScoreColor = (s) =>
        s >= 80 ? '#28a745' :
        s >= 60 ? '#ffc107' : '#dc3545';

    const getGrade = (s) =>
        s >= 90 ? 'A+' :
        s >= 80 ? 'A' :
        s >= 70 ? 'B' :
        s >= 60 ? 'C' :
        s >= 50 ? 'D' : 'F';

    const resetInterview = () => {
        window.speechSynthesis.cancel();
        if (behaviorIntervalRef.current) {
            clearInterval(behaviorIntervalRef.current);
        }
        setStep('setup');
        setAnswers({});
        setCurrentIndex(0);
        setEvaluations([]);
        setEvalProgress(0);
        setEvalTotal(0);
        setAiStatus('');
        setBehaviors([]);
        setBehaviorReport(null);
        setCurrentTip('');
        isListeningRef.current = false;
        isListeningBehaviorRef.current = false;
        isSpeakingRef.current = false;
    };

    // SETUP SCREEN
    if (step === 'setup') {
        return (
            <div style={styles.container}>
                <div style={styles.setupCard}>
                    <h2 style={styles.title}>
                        🎯 KIRI AI Interview
                    </h2>
                    <h3 style={styles.subtitle}>
                        Category: {category}
                    </h3>

                    <div style={styles.aiInterviewerBox}>
                        <div style={styles.aiAvatar}>
                            🤖
                        </div>
                        <p style={styles.aiName}>
                            KIRI - AI Interviewer
                        </p>
                        <p style={styles.aiDesc}>
                            Hi! I am KIRI. I will ask
                            questions by voice AND
                            monitor your behavior
                            to help you improve!
                        </p>
                    </div>

                    <div style={styles.formRow}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Difficulty:
                            </label>
                            <select
                                style={styles.select}
                                value={difficulty}
                                onChange={(e) =>
                                    setDifficulty(
                                        e.target.value)}
                            >
                                <option>Easy</option>
                                <option>Medium</option>
                                <option>Hard</option>
                            </select>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Company:
                            </label>
                            <select
                                style={styles.select}
                                value={company}
                                onChange={(e) =>
                                    setCompany(
                                        e.target.value)}
                            >
                                <option>General</option>
                                <option>TCS</option>
                                <option>Infosys</option>
                                <option>Wipro</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            Number of Questions:
                        </label>
                        <div style={styles.countRow}>
                            {[5, 10, 15, 20].map(n => (
                                <button
                                    key={n}
                                    style={{
                                        ...styles.countBtn,
                                        backgroundColor:
                                            questionCount
                                            === n
                                            ? '#1a73e8'
                                            : 'white',
                                        color:
                                            questionCount
                                            === n
                                            ? 'white'
                                            : '#333'
                                    }}
                                    onClick={() =>
                                        setQuestionCount(n)}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>

                    {voiceSupported ? (
                        <div style={styles.voiceInfo}>
                            🎤 Voice + 📹 Webcam +
                            🎭 Behavior Analysis Ready!
                        </div>
                    ) : (
                        <div style={
                            styles.voiceNotSupported}>
                            ⚠️ Please use Chrome browser!
                        </div>
                    )}

                    <div style={styles.featuresList}>
                        <p style={styles.featureItem}>
                            ✅ Random questions every time
                        </p>
                        <p style={styles.featureItem}>
                            ✅ KIRI speaks questions
                        </p>
                        <p style={styles.featureItem}>
                            ✅ Real time behavior tips
                        </p>
                        <p style={styles.featureItem}>
                            ✅ Technical + Behavior score
                        </p>
                    </div>

                    <button
                        style={styles.startBtn}
                        onClick={handleStartInterview}
                        disabled={loading}
                    >
                        {loading
                            ? '🎤 Starting...'
                            : '🚀 Start Interview with KIRI'}
                    </button>

                    <button
                        style={styles.backBtn}
                        onClick={() =>
                            navigate('/dashboard')}
                    >
                        ← Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // EVALUATING SCREEN
    if (evaluating) {
        return (
            <div style={styles.darkContainer}>
                <div style={styles.evalCard}>
                    <div style={styles.aiAvatar}>🤖</div>
                    <h2 style={styles.evalTitle}>
                        KIRI is Evaluating...
                    </h2>
                    <p style={styles.evalSubtitle}>
                        Analyzing answers and behavior
                    </p>
                    <div style={styles.evalProgressBar}>
                        <div style={{
                            ...styles.evalProgressFill,
                            width: evalTotal > 0
                                ? `${(evalProgress /
                                    evalTotal) * 100}%`
                                : '0%'
                        }} />
                    </div>
                    <p style={styles.evalProgressText}>
                        ✅ {evalProgress} of{' '}
                        {evalTotal} Evaluated
                    </p>
                    <p style={styles.evalWaitText}>
                        ⏳ Please wait...
                    </p>
                </div>
            </div>
        );
    }

    // FINISHED SCREEN
    if (step === 'finished') {
        const behaviorScore =
            behaviorReport?.behaviorScore || 70;
        const overallScore = Math.round(
            (score + behaviorScore) / 2
        );

        return (
            <div style={styles.container}>
                <div style={styles.finishedCard}>
                    <h2 style={styles.title}>
                        🎉 Interview Complete!
                    </h2>

                    {/* Score Cards */}
                    <div style={styles.scoreCards}>
                        <div style={styles.scoreCard}>
                            <div style={{
                                ...styles.scoreCircle,
                                borderColor:
                                    getScoreColor(score)
                            }}>
                                <p style={{
                                    ...styles.scoreNum,
                                    color:
                                        getScoreColor(score)
                                }}>
                                    {score}%
                                </p>
                                <p style={styles.scoreLbl}>
                                    Technical
                                </p>
                            </div>
                        </div>

                        <div style={styles.scoreCard}>
                            <div style={{
                                ...styles.scoreCircleLarge,
                                borderColor:
                                    getScoreColor(
                                        overallScore)
                            }}>
                                <p style={{
                                    ...styles.scoreNumLarge,
                                    color: getScoreColor(
                                        overallScore)
                                }}>
                                    {getGrade(overallScore)}
                                </p>
                                <p style={styles.gradeLabel}>
                                    Overall Grade
                                </p>
                                <p style={{
                                    ...styles.scoreNum,
                                    color: getScoreColor(
                                        overallScore)
                                }}>
                                    {overallScore}%
                                </p>
                            </div>
                        </div>

                        <div style={styles.scoreCard}>
                            <div style={{
                                ...styles.scoreCircle,
                                borderColor:
                                    getScoreColor(
                                        behaviorScore)
                            }}>
                                <p style={{
                                    ...styles.scoreNum,
                                    color: getScoreColor(
                                        behaviorScore)
                                }}>
                                    {behaviorScore}%
                                </p>
                                <p style={styles.scoreLbl}>
                                    Behavior
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Overall Message */}
                    <p style={{
                        ...styles.overallFeedback,
                        color: getScoreColor(overallScore)
                    }}>
                        {overallScore >= 80
                            ? '🌟 Excellent Performance!' :
                         overallScore >= 60
                            ? '👍 Good! Keep Practicing.' :
                         overallScore >= 40
                            ? '📚 Average. Study More.' :
                            '💪 Keep Trying!'}
                    </p>

                    {/* Summary */}
                    <div style={styles.summaryBox}>
                        <p style={styles.summaryItem}>
                            📋 Category: <b>{category}</b>
                        </p>
                        <p style={styles.summaryItem}>
                            ⚡ Difficulty:{' '}
                            <b>{difficulty}</b>
                        </p>
                        <p style={styles.summaryItem}>
                            🏢 Company: <b>{company}</b>
                        </p>
                        <p style={styles.summaryItem}>
                            ❓ Questions:{' '}
                            <b>{questions.length}</b>
                        </p>
                        <p style={styles.summaryItem}>
                            ✅ Answered:{' '}
                            <b>{evaluations.length}</b>
                        </p>
                    </div>

                    {/* Behavior Report */}
                    {behaviorReport && (
                        <div style={styles.behaviorReport}>
                            <h3 style={styles.reportTitle}>
                                🎭 Behavior Report
                            </h3>
                            <div style={styles.behaviorGrid}>
                                <div style={styles.bItem}>
                                    <p style={styles.bLabel}>
                                        👁️ Eye Contact
                                    </p>
                                    <p style={{
                                        ...styles.bValue,
                                        color: getScoreColor(
                                            behaviorReport
                                                .eyeContact)
                                    }}>
                                        {behaviorReport
                                            .eyeContact}%
                                    </p>
                                </div>
                                <div style={styles.bItem}>
                                    <p style={styles.bLabel}>
                                        🪑 Posture
                                    </p>
                                    <p style={{
                                        ...styles.bValue,
                                        color: getScoreColor(
                                            behaviorReport
                                                .posture)
                                    }}>
                                        {behaviorReport
                                            .posture}%
                                    </p>
                                </div>
                                <div style={styles.bItem}>
                                    <p style={styles.bLabel}>
                                        💪 Confidence
                                    </p>
                                    <p style={{
                                        ...styles.bValue,
                                        color: getScoreColor(
                                            behaviorReport
                                                .confidence)
                                    }}>
                                        {behaviorReport
                                            .confidence}%
                                    </p>
                                </div>
                                <div style={styles.bItem}>
                                    <p style={styles.bLabel}>
                                        😰 Nervousness
                                    </p>
                                    <p style={{
                                        ...styles.bValue,
                                        color:
                                            behaviorReport
                                            .nervousness
                                            === 'Low'
                                            ? '#28a745' :
                                            behaviorReport
                                            .nervousness
                                            === 'Medium'
                                            ? '#ffc107' :
                                            '#dc3545'
                                    }}>
                                        {behaviorReport
                                            .nervousness}
                                    </p>
                                </div>
                            </div>

                            {behaviorReport.tips
                                .length > 0 && (
                                <div style={
                                    styles.tipsSection}>
                                    <p style={
                                        styles.tipsTitle}>
                                        💡 KIRI Tips Given:
                                    </p>
                                    {behaviorReport.tips
                                        .map((tip, i) => (
                                        <p
                                            key={i}
                                            style={
                                                styles.tipItem}
                                        >
                                            • {tip}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Technical Feedback */}
                    <h3 style={styles.feedbackTitle}>
                        📊 Technical Feedback:
                    </h3>

                    {evaluations.map((ev, index) => (
                        <div
                            key={index}
                            style={styles.evalCardItem}
                        >
                            <p style={styles.evalQuestion}>
                                Q{index + 1}: {ev.question}
                            </p>
                            <p style={styles.evalAnswer}>
                                📝 {ev.answer}
                            </p>
                            <span style={{
                                ...styles.evalScore,
                                backgroundColor:
                                    getScoreColor(ev.score)
                            }}>
                                Score: {ev.score}%
                            </span>
                            <p style={styles.evalFeedback}>
                                💬 {ev.feedback}
                            </p>
                            <p style={styles.evalStrength}>
                                ✅ {ev.strengths}
                            </p>
                            <p style={styles.evalImprove}>
                                📈 {ev.improvements}
                            </p>
                            {ev.keywords_found && (
                                <p style={
                                    styles.keywordsFound}>
                                    ✨ Keywords:{' '}
                                    {ev.keywords_found}
                                </p>
                            )}
                            {ev.keywords_missed && (
                                <p style={
                                    styles.keywordsMissed}>
                                    🔑 Missed:{' '}
                                    {ev.keywords_missed}
                                </p>
                            )}
                            {ev.correct_answer && (
                                <div style={
                                    styles.correctAnswer}>
                                    <p style={
                                        styles.correctTitle}>
                                        📚 Correct Answer:
                                    </p>
                                    <p style={
                                        styles.correctText}>
                                        {ev.correct_answer}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}

                    <button
                        style={styles.startBtn}
                        onClick={() =>
                            navigate('/dashboard')}
                    >
                        📊 Go to Dashboard
                    </button>
                    <button
                        style={styles.backBtn}
                        onClick={resetInterview}
                    >
                        🔄 Try Again
                    </button>
                </div>
            </div>
        );
    }

    // INTERVIEW SCREEN
    const currentQuestion = questions[currentIndex];
    const progress =
        ((currentIndex + 1) / questions.length) * 100;

    return (
        <div style={styles.darkContainer}>

            {/* Top Bar */}
            <div style={styles.topBar}>
                <span style={styles.topTitle}>
                    🤖 KIRI — {category}
                </span>
                <span style={styles.topInfo}>
                    Q {currentIndex + 1}/
                    {questions.length} |{' '}
                    {difficulty} | {company}
                </span>
                <span style={{
                    ...styles.timerBadge,
                    backgroundColor:
                        timer <= 10
                        ? '#dc3545' : '#1a73e8'
                }}>
                    ⏱️ {timer}s
                </span>
            </div>

            {/* Progress Bar */}
            <div style={styles.progressBar}>
                <div style={{
                    ...styles.progressFill,
                    width: `${progress}%`
                }} />
            </div>

            {/* Split Screen */}
            <div style={styles.mainContent}>

                {/* Left - KIRI + Behavior */}
                <div style={styles.leftPanel}>
                    <p style={styles.panelLabel}>
                        🤖 KIRI - AI Interviewer
                    </p>
                    <AIAgent
                        isSpeaking={isSpeaking}
                        isListening={isListening}
                    />
                    <div style={
                        styles.behaviorPanelWrapper}>
                        <BehaviorPanel
                            behaviors={behaviors}
                            currentTip={currentTip}
                        />
                    </div>
                </div>

                {/* Right - Webcam */}
                <div style={styles.rightPanel}>
                    <p style={styles.panelLabel}>
                        📹 You
                    </p>
                    <Webcam
                        ref={webcamRef}
                        audio={false}
                        screenshotFormat="image/jpeg"
                        screenshotQuality={0.8}
                        style={styles.webcam}
                        mirrored={true}
                        videoConstraints={{
                            width: 640,
                            height: 480,
                            facingMode: "user"
                        }}
                    />
                    {isListening && (
                        <div style={styles.recordingBadge}>
                            🔴 Recording...
                        </div>
                    )}
                    {currentTip && (
                        <div style={styles.liveTip}>
                            💡 {currentTip}
                        </div>
                    )}
                </div>
            </div>

            {/* Question */}
            <div style={styles.questionBox}>
                <p style={styles.questionLabel}>
                    Question {currentIndex + 1}:
                </p>
                <h3 style={styles.questionText}>
                    {currentQuestion?.questionText}
                </h3>
            </div>

            {/* AI Status */}
            <div style={styles.aiStatusBox}>
                <p style={styles.aiStatusText}>
                    {isSpeaking
                        ? '🔊 KIRI is speaking...'
                        : isListening
                        ? '🎤 Listening to your answer...'
                        : aiStatus}
                </p>
            </div>

            {/* Answer Input */}
            <textarea
                style={styles.answerInput}
                placeholder="Your answer appears here..."
                value={answers[currentQuestion?.id] || ''}
                onChange={(e) => handleAnswer(
                    currentQuestion?.id, e.target.value
                )}
                rows={3}
            />

            {/* Controls */}
            <div style={styles.controls}>
                <button
                    style={{
                        ...styles.voiceBtn,
                        backgroundColor:
                            isListening
                            ? '#dc3545' : '#28a745',
                        opacity: isSpeaking ? 0.5 : 1,
                        cursor: isSpeaking
                            ? 'not-allowed' : 'pointer'
                    }}
                    onClick={toggleVoice}
                    disabled={isSpeaking}
                >
                    {isListening
                        ? '⏹️ Stop Speaking'
                        : '🎤 Start Speaking'}
                </button>

                <button
                    style={{
                        ...styles.repeatBtn,
                        opacity:
                            (isSpeaking || isListening)
                            ? 0.5 : 1
                    }}
                    onClick={() => askQuestion(
                        currentQuestion, currentIndex
                    )}
                    disabled={isSpeaking || isListening}
                >
                    🔄 Repeat
                </button>

                <button
                    style={styles.skipBtn}
                    onClick={handleNext}
                    disabled={isSpeaking}
                >
                    Skip →
                </button>

                <button
                    style={styles.nextBtn}
                    onClick={handleNext}
                    disabled={loading || isSpeaking}
                >
                    {currentIndex === questions.length - 1
                        ? '✅ Finish'
                        : 'Next →'}
                </button>
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#f0f2f5',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
    },
    darkContainer: {
        minHeight: '100vh',
        backgroundColor: '#0a1628',
        display: 'flex',
        flexDirection: 'column'
    },
    setupCard: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 2px 15px rgba(0,0,0,0.1)',
        width: '550px',
        textAlign: 'center'
    },
    finishedCard: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 2px 15px rgba(0,0,0,0.1)',
        width: '800px',
        textAlign: 'center'
    },
    evalCard: {
        backgroundColor: '#0d1f3c',
        padding: '40px',
        borderRadius: '12px',
        width: '500px',
        textAlign: 'center',
        margin: 'auto'
    },
    title: { color: '#1a73e8', margin: '0 0 10px 0' },
    subtitle: { color: '#666', margin: '0 0 15px 0' },
    evalTitle: {
        color: '#90CAF9',
        margin: '15px 0 10px 0'
    },
    evalSubtitle: { color: '#666', margin: '0 0 20px 0' },
    aiInterviewerBox: {
        backgroundColor: '#e8f0fe',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px'
    },
    aiAvatar: {
        fontSize: '50px',
        marginBottom: '10px'
    },
    aiName: {
        fontWeight: 'bold',
        color: '#1a73e8',
        fontSize: '18px',
        margin: '0 0 5px 0'
    },
    aiDesc: {
        color: '#666',
        fontSize: '13px',
        margin: 0
    },
    formRow: { display: 'flex', gap: '15px' },
    formGroup: { marginBottom: '20px', flex: 1 },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'left'
    },
    select: {
        width: '100%',
        padding: '10px',
        borderRadius: '5px',
        border: '1px solid #ddd',
        fontSize: '14px'
    },
    countRow: { display: 'flex', gap: '10px' },
    countBtn: {
        flex: 1,
        padding: '10px',
        border: '1px solid #ddd',
        borderRadius: '5px',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '16px'
    },
    voiceInfo: {
        backgroundColor: '#e8f5e9',
        color: '#28a745',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '15px',
        fontSize: '13px',
        fontWeight: 'bold'
    },
    voiceNotSupported: {
        backgroundColor: '#fff3e0',
        color: '#ff9800',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '15px',
        fontSize: '14px'
    },
    featuresList: {
        backgroundColor: '#f8f9fa',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'left'
    },
    featureItem: {
        color: '#333',
        margin: '5px 0',
        fontSize: '14px'
    },
    startBtn: {
        width: '100%',
        padding: '14px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        cursor: 'pointer',
        marginBottom: '10px'
    },
    backBtn: {
        width: '100%',
        padding: '12px',
        backgroundColor: 'white',
        color: '#666',
        border: '1px solid #ddd',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer'
    },
    evalProgressBar: {
        backgroundColor: '#1a237e',
        borderRadius: '10px',
        height: '8px',
        marginBottom: '15px'
    },
    evalProgressFill: {
        backgroundColor: '#1a73e8',
        height: '8px',
        borderRadius: '10px',
        transition: 'width 0.3s'
    },
    evalProgressText: {
        color: '#1a73e8',
        fontWeight: 'bold',
        fontSize: '18px',
        margin: '15px 0'
    },
    evalWaitText: { color: '#666', fontSize: '13px' },
    topBar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#0d1f3c',
        padding: '15px 25px',
        borderBottom: '1px solid #1a237e'
    },
    topTitle: {
        fontWeight: 'bold',
        fontSize: '16px',
        color: '#90CAF9'
    },
    topInfo: { color: '#ccc', fontSize: '14px' },
    timerBadge: {
        color: 'white',
        padding: '6px 15px',
        borderRadius: '20px',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    progressBar: {
        backgroundColor: '#1a237e',
        height: '4px'
    },
    progressFill: {
        backgroundColor: '#1a73e8',
        height: '4px',
        transition: 'width 0.3s'
    },
    mainContent: {
        display: 'flex',
        height: '420px',
        borderBottom: '1px solid #1a237e'
    },
    leftPanel: {
        flex: 1,
        padding: '15px',
        borderRight: '1px solid #1a237e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto'
    },
    rightPanel: {
        flex: 1,
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#0d1f3c'
    },
    panelLabel: {
        color: '#90CAF9',
        fontWeight: 'bold',
        margin: '0 0 10px 0',
        fontSize: '14px',
        alignSelf: 'flex-start'
    },
    behaviorPanelWrapper: {
        width: '100%',
        marginTop: '10px'
    },
    webcam: {
        width: '100%',
        flex: 1,
        borderRadius: '10px',
        border: '2px solid #1a73e8',
        objectFit: 'cover'
    },
    recordingBadge: {
        color: '#dc3545',
        fontWeight: 'bold',
        marginTop: '8px',
        fontSize: '13px'
    },
    liveTip: {
        backgroundColor: '#0d1f3c',
        color: '#00d4ff',
        padding: '8px 12px',
        borderRadius: '8px',
        marginTop: '8px',
        fontSize: '12px',
        fontWeight: 'bold',
        border: '1px solid #00d4ff',
        textAlign: 'center'
    },
    questionBox: {
        backgroundColor: '#1a237e',
        padding: '15px 25px',
        borderLeft: '4px solid #1a73e8'
    },
    questionLabel: {
        color: '#90CAF9',
        fontSize: '12px',
        margin: '0 0 5px 0'
    },
    questionText: {
        color: 'white',
        margin: 0,
        fontSize: '18px'
    },
    aiStatusBox: {
        backgroundColor: '#0d1f3c',
        padding: '10px 25px',
        textAlign: 'center',
        borderBottom: '1px solid #1a237e'
    },
    aiStatusText: {
        color: '#90CAF9',
        margin: 0,
        fontSize: '14px',
        fontWeight: 'bold'
    },
    answerInput: {
        width: '100%',
        padding: '12px 25px',
        border: 'none',
        borderBottom: '1px solid #1a237e',
        fontSize: '14px',
        backgroundColor: '#0a1628',
        color: 'white',
        resize: 'none',
        boxSizing: 'border-box',
        outline: 'none'
    },
    controls: {
        display: 'flex',
        gap: '10px',
        padding: '15px 25px',
        backgroundColor: '#0d1f3c',
        marginTop: 'auto'
    },
    voiceBtn: {
        flex: 2,
        padding: '12px',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: 'bold'
    },
    repeatBtn: {
        flex: 1,
        padding: '12px',
        backgroundColor: '#37474f',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer'
    },
    skipBtn: {
        flex: 1,
        padding: '12px',
        backgroundColor: '#37474f',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer'
    },
    nextBtn: {
        flex: 2,
        padding: '12px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    scoreCards: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '20px',
        margin: '20px 0'
    },
    scoreCard: { textAlign: 'center' },
    scoreCircle: {
        width: '100px',
        height: '100px',
        borderRadius: '50%',
        border: '4px solid',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        margin: '0 auto'
    },
    scoreCircleLarge: {
        width: '140px',
        height: '140px',
        borderRadius: '50%',
        border: '5px solid',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        margin: '0 auto',
        backgroundColor: '#f8f9fa'
    },
    scoreNum: {
        fontSize: '24px',
        fontWeight: 'bold',
        margin: 0
    },
    scoreNumLarge: {
        fontSize: '36px',
        fontWeight: 'bold',
        margin: 0
    },
    scoreLbl: {
        color: '#666',
        margin: 0,
        fontSize: '12px'
    },
    gradeLabel: {
        color: '#666',
        margin: 0,
        fontSize: '11px'
    },
    overallFeedback: {
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '20px',
        textAlign: 'center'
    },
    summaryBox: {
        backgroundColor: '#f8f9fa',
        padding: '15px 25px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'left'
    },
    summaryItem: { margin: '5px 0', color: '#555' },
    behaviorReport: {
        backgroundColor: '#f8f9fa',
        padding: '20px',
        borderRadius: '10px',
        marginBottom: '20px',
        textAlign: 'left'
    },
    reportTitle: { color: '#333', margin: '0 0 15px 0' },
    behaviorGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '15px',
        marginBottom: '15px'
    },
    bItem: {
        backgroundColor: 'white',
        padding: '10px',
        borderRadius: '8px',
        textAlign: 'center'
    },
    bLabel: {
        color: '#666',
        fontSize: '13px',
        margin: '0 0 5px 0'
    },
    bValue: {
        fontSize: '22px',
        fontWeight: 'bold',
        margin: 0
    },
    tipsSection: {
        backgroundColor: 'white',
        padding: '15px',
        borderRadius: '8px'
    },
    tipsTitle: {
        fontWeight: 'bold',
        color: '#333',
        margin: '0 0 10px 0'
    },
    tipItem: {
        color: '#555',
        margin: '5px 0',
        fontSize: '14px'
    },
    feedbackTitle: {
        textAlign: 'left',
        color: '#333',
        marginBottom: '15px'
    },
    evalCardItem: {
        backgroundColor: '#f8f9fa',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '15px',
        textAlign: 'left',
        borderLeft: '4px solid #1a73e8'
    },
    evalQuestion: {
        fontWeight: 'bold',
        color: '#333',
        margin: '0 0 8px 0'
    },
    evalAnswer: {
        color: '#666',
        fontSize: '13px',
        margin: '0 0 8px 0',
        fontStyle: 'italic'
    },
    evalScore: {
        color: 'white',
        padding: '3px 10px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: 'bold',
        display: 'inline-block',
        marginBottom: '8px'
    },
    evalFeedback: { color: '#333', margin: '8px 0 4px 0' },
    evalStrength: { color: '#28a745', margin: '4px 0' },
    evalImprove: { color: '#dc3545', margin: '4px 0' },
    keywordsFound: {
        color: '#28a745',
        margin: '4px 0',
        fontSize: '13px'
    },
    keywordsMissed: {
        color: '#dc3545',
        margin: '4px 0',
        fontSize: '13px'
    },
    correctAnswer: {
        backgroundColor: '#e8f5e9',
        padding: '10px 15px',
        borderRadius: '8px',
        marginTop: '10px',
        borderLeft: '4px solid #28a745'
    },
    correctTitle: {
        fontWeight: 'bold',
        color: '#28a745',
        margin: '0 0 5px 0'
    },
    correctText: {
        color: '#333',
        margin: 0,
        fontSize: '14px'
    }
};

export default Interview;