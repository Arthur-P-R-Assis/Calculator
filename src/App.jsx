import { useState } from 'react';
import Button from './components/button/index.jsx';
import Input from "./components/input";

import {Container, Content,Row, Column} from  './styles.jsx';
 
const App = () => {
// estado:
const [currentNumber, setCurrentNumber] = useState('0');

// utils
const isOp = (ch) => ['+','-','×','÷'].includes(ch);
const trimTrailingOp = (s) => isOp(s.slice(-1)) ? s.slice(0, -1) : s;

// limpar tudo
const handleOnClear = () => {
  setCurrentNumber('0');
};

// dígito (concatena, sem zero à esquerda)
const handleAddNumber = (number) => {
  setCurrentNumber(prev => {
    const base = (prev === '0' || prev === 'Erro') ? '' : prev;
    return base + number;
  });
};

// vírgula decimal (só adiciona na “última” parte numérica)
const handleAddDecimal = () => {
  setCurrentNumber(prev => {
    const s = (prev === 'Erro') ? '0' : prev;
    const lastChunk = s.split(/[+\-×÷()]/).pop(); // trecho após o último operador
    if (lastChunk.includes(',')) return s;        // já tem vírgula
    if (s === '0' || isOp(s.slice(-1)) || s.slice(-1) === '(') return s + '0,';
    return s + ',';
  });
};

// (+/-) — troca o sinal do último número
const handleToggleSign = () => {
  setCurrentNumber(prev => {
    const s = (prev === 'Erro') ? '0' : prev;
    const m = s.match(/-?\d+(?:,\d+)?(?=[^0-9,]*$)/); // último número
    if (!m) return s;
    const start = m.index;
    const old   = m[0];
    const swapped = old.startsWith('-') ? old.slice(1) : '-' + old;
    return s.slice(0, start) + swapped + s.slice(start + old.length);
  });
};

/* ------------------ OPERADORES (apenas anexam) ------------------ */

// + 
const handleSumNumbers = () => {
  setCurrentNumber(prev => {
    let s = (prev === 'Erro') ? '0' : prev;
    s = (s === '0') ? '0' : s;
    // evita dois operadores seguidos (troca o último)
    if (isOp(s.slice(-1))) s = s.slice(0, -1);
    return s === '0' ? '0' : s + '+';
  });
};

// -  (permite unário: se acabou de digitar operador, deixa adicionar '-')
const handleMinusNumbers = () => {
  setCurrentNumber(prev => {
    let s = (prev === 'Erro') ? '0' : prev;
    if (s === '0') return '-';
    const last = s.slice(-1);
    if (last === '-') return s;          // já tem '-'
    if (isOp(last)) return s + '-';      // unário
    return s + '-';                      // binário
  });
};

// x
const handleMultiplyNumbers = () => {
  setCurrentNumber(prev => {
    let s = (prev === 'Erro') ? '0' : prev;
    if (isOp(s.slice(-1))) s = s.slice(0, -1);
    return s === '0' ? '0' : s + '×';
  });
};

// ÷
const handleDivideNumbers = () => {
  setCurrentNumber(prev => {
    let s = (prev === 'Erro') ? '0' : prev;
    if (isOp(s.slice(-1))) s = s.slice(0, -1);
    return s === '0' ? '0' : s + '÷';
  });
};

// % — aplica ao último número
const handlePercent = () => {
  setCurrentNumber(prev => {
    const s = (prev === 'Erro') ? '0' : prev;
    const m = s.match(/-?\d+(?:,\d+)?(?=[^0-9,]*$)/);
    if (!m) return s;
    const start = m.index;
    const old   = m[0];
    const val   = Number(old.replace(',', '.')) / 100;
    const neu   = String(val).replace('.', ',');
    return s.slice(0, start) + neu + s.slice(start + old.length);
  });
};

// () — abre/fecha conforme o contexto
const handleParentheses = () => {
  setCurrentNumber(prev => {
    let s = (prev === 'Erro') ? '0' : prev;
    const last = s.slice(-1);
    const opens  = (s.match(/\(/g) || []).length;
    const closes = (s.match(/\)/g) || []).length;

    if (s === '0' || isOp(last) || last === '(') return (s === '0' ? '' : s) + '(';
    if (opens > closes) return s + ')';
    return s + '(';
  });
};

// apaga 1 caractere 
const handleBackspace = () => {
  setCurrentNumber(prev => {
    if (prev === 'Erro' || prev === '0') return '0';
    const next = prev.slice(0, -1);          // remove o último char
    if (next === '' || next === '-') return '0';
    return next;
  });
};

/* ------------------ IGUAL = avalia a expressão inteira ------------------ */

const handleEquals = () => {
  setCurrentNumber(prev => {
    if (prev === 'Erro') return '0';

    // fecha operador pendente e parênteses abertos
    let exprTxt = trimTrailingOp(prev);
    const open  = (exprTxt.match(/\(/g) || []).length;
    const close = (exprTxt.match(/\)/g) || []).length;
    exprTxt += ')'.repeat(Math.max(0, open - close));

    // traduz para JS
    let expr = exprTxt
      .replaceAll('×', '*')
      .replaceAll('÷', '/')
      .replaceAll(',', '.');

    // sanitização básica (somente números, operadores, ponto e parênteses)
    if (!/^[\d+\-*/().\s]+$/.test(expr)) return 'Erro';

    try {
      const result = Function(`"use strict";return (${expr})`)();
      if (!Number.isFinite(result)) return 'Erro';
      // formatação simples, removendo .0 desnecessário
      const out = String(+result.toPrecision(12)).replace('.', ',');
      return out;
    } catch {
      return 'Erro';
    }
  });
};

  return (
    <>
      <Container>
        <Content>
          <h1>Calculator</h1>
          <Input value={currentNumber}/>
          <Row>
            <Button label = "h" $bg="black" $color="#000"/>
            <Button label = "cu" $bg="black" $color="#000"/>
            <Button onClick={handleBackspace} aria-label="Apagar">
              <i className="bi bi-backspace-fill"></i>
            </Button>

          </Row>
          <Row>
            <Button label = "C" onClick ={handleOnClear}/>
            <Button label = "()" onClick ={() => handleParentheses()}/>
            <Button label = "%" onClick ={() => handlePercent()}/>
            <Button label = "÷" onClick ={() => handleDivideNumbers()}/>
          </Row>
          <Row>
            <Button label = "7" onClick ={() => handleAddNumber('7')}/>
            <Button label = "8" onClick ={() => handleAddNumber('8')}/>
            <Button label = "9" onClick ={() => handleAddNumber('9')}/>
            <Button label = "×" onClick ={() => handleMultiplyNumbers()}/>
          </Row>
          <Row>
            <Button label = "4" onClick ={() => handleAddNumber('4')}/>
            <Button label = "5" onClick ={() => handleAddNumber('5')}/>
            <Button label = "6" onClick ={() => handleAddNumber('6')}/>
            <Button label = "-" onClick ={() => handleMinusNumbers()}/>
          </Row>
          <Row>
            <Button label = "1" onClick ={() => handleAddNumber('1')}/>
            <Button label = "2" onClick ={() => handleAddNumber('2')}/>
            <Button label = "3" onClick ={() => handleAddNumber('3')}/>
            <Button label = "+" onClick ={() => handleSumNumbers()}/>
          </Row>
          <Row>
            <Button label = "(+/-)" onClick ={() => handleToggleSign()}/>
            <Button label = "0" onClick ={() => handleAddNumber('0')}/>
            <Button label = "," onClick ={() => handleAddDecimal()}/>
            <Button label = "=" onClick ={() => handleEquals()}/>
          </Row>
        </Content>
      </Container>
    </>
  );
}

export default App
